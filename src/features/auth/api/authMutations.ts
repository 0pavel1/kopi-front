import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  API_PATHS,
  apiClient,
  getApiErrorMessage,
  type AuthSessionDto,
  type LoginRequestDto,
  type RegisterRequestDto,
  type TelegramAuthPayloadDto,
} from '@/shared/api';
import { useSessionStore, useToastStore } from '@/shared/model';
import { cardQueryKeys } from '@/entities/card';
import { promoQueryKeys } from '@/entities/promo-history';
import { sessionQueryKeys } from '@/entities/session';
import { subscriptionQueryKeys } from '@/entities/subscription';

function useApplySession() {
  const queryClient = useQueryClient();
  const setTokens = useSessionStore((s) => s.setTokens);

  return (session: AuthSessionDto) => {
    queryClient.setQueryData(sessionQueryKeys.profile(), session.user);
    setTokens(session.tokens.accessToken, session.tokens.refreshToken);
    queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all });
    queryClient.invalidateQueries({ queryKey: cardQueryKeys.all });
    queryClient.invalidateQueries({ queryKey: promoQueryKeys.all });
  };
}

export function useRegisterMutation() {
  const applySession = useApplySession();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (dto: RegisterRequestDto) => {
      const { data } = await apiClient.post<AuthSessionDto>(API_PATHS.AUTH.REGISTER, dto);
      return data;
    },
    onSuccess: async (session) => {
      await applySession(session);
      showToast('Аккаунт создан!');
    },
    onError: (err) => showToast(getApiErrorMessage(err, 'Не удалось зарегистрироваться')),
  });
}

export function useLoginMutation() {
  const applySession = useApplySession();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (dto: LoginRequestDto) => {
      const { data } = await apiClient.post<AuthSessionDto>(API_PATHS.AUTH.LOGIN, dto);
      return data;
    },
    onSuccess: async (session) => {
      await applySession(session);
      showToast('С возвращением!');
    },
    onError: (err) => showToast(getApiErrorMessage(err, 'Не удалось войти')),
  });
}

export function useTelegramAuthMutation() {
  const applySession = useApplySession();
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (payload?: TelegramAuthPayloadDto) => {
      const { data } = await apiClient.post<AuthSessionDto>(
        API_PATHS.AUTH.TELEGRAM,
        payload ?? {
          id: 10001,
          first_name: 'Павел',
          username: 'pavel_user',
          auth_date: Math.floor(Date.now() / 1000),
          hash: 'mock_tg_hash',
        }
      );
      return data;
    },
    onSuccess: async (session) => {
      await applySession(session);
      showToast('Вход через Telegram выполнен');
    },
    onError: (err) => showToast(getApiErrorMessage(err)),
  });
}

export function useDemoAuthMutation() {
  const applySession = useApplySession();

  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<AuthSessionDto>(API_PATHS.AUTH.DEMO);
      return data;
    },
    onSuccess: async (session) => {
      await applySession(session);
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  const clearSession = useSessionStore((s) => s.clearSession);
  const refreshToken = useSessionStore((s) => s.refreshToken);
  const showToast = useToastStore((s) => s.showToast);

  return useMutation({
    mutationFn: async () => {
      await apiClient.post(API_PATHS.AUTH.LOGOUT, { refreshToken });
    },
    onSettled: () => {
      clearSession();
      queryClient.clear();
      showToast('Вы вышли из аккаунта');
    },
  });
}
