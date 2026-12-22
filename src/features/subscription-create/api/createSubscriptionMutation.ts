import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  API_PATHS,
  apiClient,
  getApiErrorMessage,
  type CreateSubscriptionDto,
  type SubscriptionDto,
} from '@/shared/api';
import { useToastStore } from '@/shared/model';
import { cardQueryKeys } from '@/entities/card';
import { promoQueryKeys } from '@/entities/promo-history';
import { subscriptionQueryKeys } from '@/entities/subscription';

export function useCreateSubscriptionMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (dto: CreateSubscriptionDto) => {
      const { data } = await apiClient.post<SubscriptionDto>(
        API_PATHS.SUBSCRIPTIONS.CREATE,
        dto
      );
      return data;
    },
    onSuccess: async (created) => {
      queryClient.removeQueries({ queryKey: ['calendar'], type: 'inactive' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all, refetchType: 'all' }),
        queryClient.invalidateQueries({ queryKey: cardQueryKeys.all, refetchType: 'all' }),
        queryClient.invalidateQueries({ queryKey: promoQueryKeys.all, refetchType: 'all' }),
        queryClient.invalidateQueries({ queryKey: ['calendar'], refetchType: 'all' }),
      ]);
      showToast(`${created.name} добавлена`);
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}
