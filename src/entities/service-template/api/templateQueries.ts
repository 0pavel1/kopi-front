import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { API_PATHS, apiClient, type ServiceTemplateDto } from '@/shared/api';

export const templateQueryKeys = {
  all: ['catalog', 'services'] as const,
  search: (q: string) => [...templateQueryKeys.all, q] as const,
};

export async function fetchServiceTemplates(q = ''): Promise<ServiceTemplateDto[]> {
  const { data } = await apiClient.get<ServiceTemplateDto[]>(API_PATHS.CATALOG.SERVICES, {
    params: q.trim() ? { q: q.trim() } : undefined,
  });
  return data;
}

export function useServiceTemplatesQuery(query = '') {
  return useQuery({
    queryKey: templateQueryKeys.search(query),
    queryFn: () => fetchServiceTemplates(query),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 10,
  });
}
