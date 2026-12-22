import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  API_PATHS,
  apiClient,
  getApiErrorMessage,
  type CreateServiceTemplateDto,
  type ServiceTemplateDto,
} from '@/shared/api';
import { useToastStore } from '@/shared/model';
import { templateQueryKeys } from '@/entities/service-template';

export function useCreateTemplateMutation(options?: { showToastOnSuccess?: boolean }) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);
  const showToastOnSuccess = options?.showToastOnSuccess ?? true;

  return useMutation({
    mutationFn: async (dto: CreateServiceTemplateDto) => {
      const { data } = await apiClient.post<ServiceTemplateDto>(
        API_PATHS.CATALOG.SERVICES,
        dto
      );
      return data;
    },
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: templateQueryKeys.all });
      if (showToastOnSuccess) {
        showToast(`Шаблон «${created.name}» сохранён`);
      }
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}

export function useDeleteTemplateMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      await apiClient.delete(API_PATHS.CATALOG.BY_ID(id));
      return { id, name };
    },
    onSuccess: async ({ name }) => {
      await queryClient.invalidateQueries({ queryKey: templateQueryKeys.all });
      showToast(`Шаблон «${name}» удалён`);
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}
