import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  API_PATHS,
  apiClient,
  getApiErrorMessage,
  type CardSummaryDto,
  type ParticipantDto,
  type PromoHistoryEntryDto,
  type SubscriptionDto,
  type SubscriptionsListResponseDto,
  type UpdateSubscriptionDto,
} from '@/shared/api';
import { getMonthlyRub } from '@/shared/lib';
import { useToastStore } from '@/shared/model';
import { cardQueryKeys } from '@/entities/card';
import { promoQueryKeys } from '@/entities/promo-history';
import { subscriptionQueryKeys } from '@/entities/subscription';

async function invalidateAllSubscriptionScopes(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.removeQueries({ queryKey: ['calendar'], type: 'inactive' });
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all, refetchType: 'all' }),
    queryClient.invalidateQueries({ queryKey: cardQueryKeys.all, refetchType: 'all' }),
    queryClient.invalidateQueries({ queryKey: promoQueryKeys.all, refetchType: 'all' }),
    queryClient.invalidateQueries({ queryKey: ['calendar'], refetchType: 'all' }),
  ]);
}

function patchStatusOptimistically(
  queryClient: ReturnType<typeof useQueryClient>,
  subId: string,
  targetStatus: 'active' | 'cancelled'
) {
  const prevSubs = queryClient.getQueryData<SubscriptionsListResponseDto>(
    subscriptionQueryKeys.list()
  );
  const prevCards = queryClient.getQueryData<CardSummaryDto[]>(cardQueryKeys.list());

  const targetSub = prevSubs?.items.find((s) => s.id === subId);

  if (prevSubs && targetSub) {
    const updatedItems = prevSubs.items.map((s) =>
      s.id === subId ? { ...s, status: targetStatus } : s
    );
    const activeItems = updatedItems.filter((s) => s.status === 'active');
    const monthlyTotalRub = Math.round(
      activeItems.reduce((sum, s) => sum + getMonthlyRub(s), 0)
    );
    queryClient.setQueryData<SubscriptionsListResponseDto>(subscriptionQueryKeys.list(), {
      ...prevSubs,
      items: updatedItems,
      summary: {
        ...prevSubs.summary,
        monthlyTotalRub,
        activeCount: activeItems.length,
        trialsCount: activeItems.filter((s) => s.isTrial).length,
      },
    });

    if (prevCards && targetSub.cardId) {
      const deltaCount = targetStatus === 'active' ? 1 : -1;
      const deltaRub = Math.round(getMonthlyRub(targetSub)) * deltaCount;
      queryClient.setQueryData<CardSummaryDto[]>(
        cardQueryKeys.list(),
        prevCards.map((c) =>
          c.id === targetSub.cardId
            ? {
                ...c,
                subscriptionsCount: Math.max(0, c.subscriptionsCount + deltaCount),
                monthlyTotalRub: Math.max(0, c.monthlyTotalRub + deltaRub),
              }
            : c
        )
      );
    }
  }

  return { prevSubs, prevCards };
}

export function useArchiveSubscriptionMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (sub: { id: string; name: string }) => {
      const { data } = await apiClient.post<SubscriptionDto>(
        API_PATHS.SUBSCRIPTIONS.ARCHIVE(sub.id)
      );
      return data;
    },
    onMutate: async (sub) => {
      await queryClient.cancelQueries({ queryKey: subscriptionQueryKeys.all });
      await queryClient.cancelQueries({ queryKey: cardQueryKeys.all });
      return patchStatusOptimistically(queryClient, sub.id, 'cancelled');
    },
    onSuccess: (updated) => {
      showToast(`${updated.name} перенесена в архив`);
      void invalidateAllSubscriptionScopes(queryClient);
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prevSubs) queryClient.setQueryData(subscriptionQueryKeys.list(), ctx.prevSubs);
      if (ctx?.prevCards) queryClient.setQueryData(cardQueryKeys.list(), ctx.prevCards);
      showToast(getApiErrorMessage(err));
    },
  });
}

export function useRestoreSubscriptionMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (sub: { id: string; name: string }) => {
      const { data } = await apiClient.post<SubscriptionDto>(
        API_PATHS.SUBSCRIPTIONS.RESTORE(sub.id)
      );
      return data;
    },
    onMutate: async (sub) => {
      await queryClient.cancelQueries({ queryKey: subscriptionQueryKeys.all });
      await queryClient.cancelQueries({ queryKey: cardQueryKeys.all });
      return patchStatusOptimistically(queryClient, sub.id, 'active');
    },
    onSuccess: (updated) => {
      showToast(`${updated.name} восстановлена`);
      void invalidateAllSubscriptionScopes(queryClient);
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prevSubs) queryClient.setQueryData(subscriptionQueryKeys.list(), ctx.prevSubs);
      if (ctx?.prevCards) queryClient.setQueryData(cardQueryKeys.list(), ctx.prevCards);
      showToast(getApiErrorMessage(err));
    },
  });
}

export function useUpdateSubscriptionCardMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async ({
      subId,
      cardId,
      cardLabel,
      confirmUseUsedCard,
    }: {
      subId: string;
      cardId: string | null;
      cardLabel: string;
      confirmUseUsedCard?: boolean;
    }) => {
      const dto: UpdateSubscriptionDto = { cardId, confirmUseUsedCard };
      const { data } = await apiClient.patch<SubscriptionDto>(
        API_PATHS.SUBSCRIPTIONS.BY_ID(subId),
        dto
      );
      return { data, cardLabel };
    },
    onSuccess: async ({ cardLabel }) => {
      await invalidateAllSubscriptionScopes(queryClient);
      showToast(`Выбрана карта оплаты: ${cardLabel}`);
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}

export function useToggleParticipantMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async ({
      subId,
      participantId,
      paid,
    }: {
      subId: string;
      participantId: string;
      paid: boolean;
    }) => {
      const { data } = await apiClient.patch<SubscriptionDto>(
        API_PATHS.SUBSCRIPTIONS.PARTICIPANT(subId, participantId),
        { paid }
      );
      return data;
    },
    onMutate: async ({ subId, participantId, paid }) => {
      await queryClient.cancelQueries({ queryKey: subscriptionQueryKeys.all });
      const prev = queryClient.getQueryData<SubscriptionsListResponseDto>(
        subscriptionQueryKeys.list()
      );
      if (prev) {
        queryClient.setQueryData<SubscriptionsListResponseDto>(subscriptionQueryKeys.list(), {
          ...prev,
          items: prev.items.map((s) =>
            s.id === subId && s.shared
              ? {
                  ...s,
                  shared: {
                    ...s.shared,
                    participants: s.shared.participants.map((p) =>
                      p.id === participantId ? { ...p, paid } : p
                    ),
                  },
                }
              : s
          ),
        });
      }
      return { prev };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all });
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(subscriptionQueryKeys.list(), ctx.prev);
      showToast(getApiErrorMessage(err));
    },
  });
}

export function useUpdateSubscriptionSharedMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async ({
      subId,
      participants,
    }: {
      subId: string;
      participants: ParticipantDto[];
    }) => {
      const nextShared =
        participants.length > 0
          ? { totalPeople: participants.length + 1, participants }
          : null;
      const dto: UpdateSubscriptionDto = { shared: nextShared };
      const { data } = await apiClient.patch<SubscriptionDto>(
        API_PATHS.SUBSCRIPTIONS.BY_ID(subId),
        dto
      );
      return data;
    },
    onMutate: async ({ subId, participants }) => {
      await queryClient.cancelQueries({ queryKey: subscriptionQueryKeys.all });
      const prev = queryClient.getQueryData<SubscriptionsListResponseDto>(
        subscriptionQueryKeys.list()
      );
      if (prev) {
        const nextShared =
          participants.length > 0
            ? { totalPeople: participants.length + 1, participants }
            : null;
        const updatedItems = prev.items.map((s) =>
          s.id === subId ? { ...s, shared: nextShared } : s
        );
        const activeItems = updatedItems.filter((s) => s.status === 'active');
        const monthlyTotalRub = Math.round(
          activeItems.reduce((sum, s) => sum + getMonthlyRub(s), 0)
        );
        queryClient.setQueryData<SubscriptionsListResponseDto>(subscriptionQueryKeys.list(), {
          ...prev,
          items: updatedItems,
          summary: {
            ...prev.summary,
            monthlyTotalRub,
          },
        });
      }
      return { prev };
    },
    onSuccess: async (updated) => {
      await invalidateAllSubscriptionScopes(queryClient);
      showToast(
        updated.shared ? 'Состав участников обновлён' : 'Подписка переведена в личную'
      );
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(subscriptionQueryKeys.list(), ctx.prev);
      showToast(getApiErrorMessage(err));
    },
  });
}

export function useTogglePromoHistoryMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async ({
      serviceName,
      cardId,
      cardLabel,
      isCurrentlyMarked,
    }: {
      serviceName: string;
      cardId: string;
      cardLabel: string;
      isCurrentlyMarked: boolean;
    }) => {
      if (isCurrentlyMarked) {
        await apiClient.delete(API_PATHS.PROMO_HISTORY.MARK, {
          params: { serviceName, cardId },
        });
        return { removed: true, serviceName, cardLabel };
      }
      await apiClient.post<PromoHistoryEntryDto>(API_PATHS.PROMO_HISTORY.MARK, {
        serviceName,
        cardId,
      });
      return { removed: false, serviceName, cardLabel };
    },
    onSuccess: ({ removed, serviceName, cardLabel }) => {
      queryClient.invalidateQueries({ queryKey: promoQueryKeys.all });
      showToast(
        removed
          ? `Отметка «была» с «${cardLabel}» снята`
          : `Отмечено: промо «${serviceName}» было на карте`
      );
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}
