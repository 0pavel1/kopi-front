import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  API_PATHS,
  apiClient,
  getApiErrorMessage,
  type ChangePasswordRequestDto,
  type TelegramLinkDto,
  type UpdateProfileRequestDto,
  type UserProfileDto,
} from '@/shared/api';
import { env } from '@/shared/config';
import { useToastStore } from '@/shared/model';
import { sessionQueryKeys } from '@/entities/session';

export function useUpdateProfileMutation(successMessage?: string) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (dto: UpdateProfileRequestDto) => {
      const { data } = await apiClient.patch<UserProfileDto>(API_PATHS.PROFILE.ME, dto);
      return data;
    },
    onMutate: async (dto) => {
      await queryClient.cancelQueries({ queryKey: sessionQueryKeys.profile() });
      const prev = queryClient.getQueryData<UserProfileDto>(sessionQueryKeys.profile());
      if (prev) {
        queryClient.setQueryData<UserProfileDto>(sessionQueryKeys.profile(), { ...prev, ...dto });
      }
      return { prev };
    },
    onSuccess: (user) => {
      queryClient.setQueryData(sessionQueryKeys.profile(), user);
      if (successMessage) showToast(successMessage);
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(sessionQueryKeys.profile(), ctx.prev);
      showToast(getApiErrorMessage(err));
    },
  });
}

export function useChangePasswordMutation() {
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (dto: ChangePasswordRequestDto) => {
      await apiClient.post(API_PATHS.PROFILE.PASSWORD, dto);
    },
    onSuccess: () => {
      showToast('Пароль успешно обновлён');
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}

export function useLinkTelegramMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<TelegramLinkDto>(API_PATHS.PROFILE.TG_LINK);
      return data;
    },
    onSuccess: (res) => {
      queryClient.setQueryData(sessionQueryKeys.profile(), res.user);
      if (res.user.tgLinked) {
        showToast(`Telegram привязан к @${env.TG_BOT_USERNAME}`);
      } else {
        showToast('Откройте бота и нажмите Start для привязки');
      }
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}

export function useToggleTelegramNotifyMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (enabled: boolean) => {
      const { data } = await apiClient.patch<UserProfileDto>(API_PATHS.PROFILE.TG_NOTIFY, {
        enabled,
      });
      return data;
    },
    onMutate: async (enabled) => {
      await queryClient.cancelQueries({ queryKey: sessionQueryKeys.profile() });
      const prev = queryClient.getQueryData<UserProfileDto>(sessionQueryKeys.profile());
      if (prev) {
        queryClient.setQueryData<UserProfileDto>(sessionQueryKeys.profile(), {
          ...prev,
          tgNotifyEnabled: enabled,
        });
      }
      return { prev };
    },
    onSuccess: (user) => {
      queryClient.setQueryData(sessionQueryKeys.profile(), user);
      showToast(
        user.tgNotifyEnabled
          ? 'Уведомления в Telegram включены'
          : 'Уведомления в Telegram приостановлены'
      );
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(sessionQueryKeys.profile(), ctx.prev);
      showToast(getApiErrorMessage(err));
    },
  });
}

export function useTestTelegramMutation() {
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async () => {
      await apiClient.post(API_PATHS.PROFILE.TG_TEST);
    },
    onSuccess: () => showToast(`Тестовое уведомление отправлено в @${env.TG_BOT_USERNAME}`),
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}

export function useBrowserPushToggle() {
  const updateProfile = useUpdateProfileMutation();
  const showToast = useToastStore((s) => s.showToast);

  return async (currentlyEnabled: boolean) => {
    if (currentlyEnabled) {
      await updateProfile.mutateAsync({ browserPushEnabled: false });
      showToast('Уведомления в браузере отключены');
      return;
    }

    if ('Notification' in window && typeof Notification.requestPermission === 'function') {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          await updateProfile.mutateAsync({ browserPushEnabled: true });
          new Notification('kopi · Уведомления включены', {
            body: 'Будем заранее напоминать о списаниях и конце триалов.',
          });
          showToast('Пуши в браузере включены');
          return;
        }
        if (perm === 'denied') {
          showToast('Доступ запрещён в настройках браузера');
          return;
        }
      } catch {
        // fallback for restricted environments
      }
    }

    await updateProfile.mutateAsync({ browserPushEnabled: true });
    showToast('Пуши в браузере включены (демо)');
  };
}
