import { useQuery } from '@tanstack/react-query';
import { API_PATHS, apiClient, type PromoHistoryEntryDto } from '@/shared/api';
import { normalizeServiceName } from '@/shared/lib';
import { useSessionStore } from '@/shared/model';

export const promoQueryKeys = {
  all: ['promo-history'] as const,
  list: (serviceName?: string) => [...promoQueryKeys.all, serviceName || 'all'] as const,
};

export async function fetchPromoHistory(serviceName?: string): Promise<PromoHistoryEntryDto[]> {
  const { data } = await apiClient.get<PromoHistoryEntryDto[]>(API_PATHS.PROMO_HISTORY.LIST, {
    params: serviceName ? { serviceName } : undefined,
  });
  return data;
}

export function usePromoHistoryQuery() {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: promoQueryKeys.list(),
    queryFn: () => fetchPromoHistory(),
    enabled: isAuthenticated,
  });
}

export function getUsedPromoCardIds(
  history: PromoHistoryEntryDto[],
  serviceName: string
): Set<string> {
  const key = normalizeServiceName(serviceName);
  const used = new Set<string>();
  if (!key) return used;
  for (const entry of history) {
    if (normalizeServiceName(entry.serviceName) === key && entry.cardId) {
      used.add(entry.cardId);
    }
  }
  return used;
}
