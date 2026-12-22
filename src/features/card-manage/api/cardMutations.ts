import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  API_PATHS,
  apiClient,
  getApiErrorMessage,
  type CardSummaryDto,
  type CreateCardDto,
} from '@/shared/api';
import { useToastStore } from '@/shared/model';
import { cardQueryKeys } from '@/entities/card';
import { subscriptionQueryKeys } from '@/entities/subscription';

export function useCreateCardMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (dto: CreateCardDto) => {
      const { data } = await apiClient.post<CardSummaryDto>(API_PATHS.CARDS.CREATE, dto);
      return data;
    },
    onSuccess: async (created) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: cardQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all }),
      ]);
      showToast(`Карта «${created.name}» добавлена`);
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}

export function useDeleteCardMutation(onDeleted?: (cardId: string) => void) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async ({ cardId, cardName }: { cardId: string; cardName: string }) => {
      await apiClient.delete(API_PATHS.CARDS.BY_ID(cardId));
      return { cardId, cardName };
    },
    onSuccess: async ({ cardId, cardName }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: cardQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['calendar'] }),
      ]);
      onDeleted?.(cardId);
      showToast(`Карта «${cardName}» удалена`);
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}
