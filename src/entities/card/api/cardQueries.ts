import { useQuery } from '@tanstack/react-query';
import { API_PATHS, apiClient, type CardSummaryDto } from '@/shared/api';
import { useSessionStore } from '@/shared/model';

export const cardQueryKeys = {
  all: ['cards'] as const,
  list: () => [...cardQueryKeys.all, 'list'] as const,
};

export async function fetchCards(): Promise<CardSummaryDto[]> {
  const { data } = await apiClient.get<CardSummaryDto[]>(API_PATHS.CARDS.LIST);
  return data;
}

export function useCardsQuery() {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: cardQueryKeys.list(),
    queryFn: fetchCards,
    enabled: isAuthenticated,
  });
}
