import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/shared/config';
import { useSessionStore } from '@/shared/model';
import { API_PATHS, type ApiErrorDto, type AuthTokensDto } from './contract';
import { mockApiAdapter } from './mockAdapter';

export const apiClient = axios.create({
  baseURL: env.API_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(env.USE_MOCK_API ? { adapter: mockApiAdapter } : {}),
});

apiClient.interceptors.request.use((config) => {
  const token = useSessionStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorDto>) => {
    const original = error.config as RetryableConfig | undefined;
    if (error.response?.status === 401 && original && !original._retry && !env.USE_MOCK_API) {
      original._retry = true;
      const refreshToken = useSessionStore.getState().refreshToken;
      if (refreshToken) {
        try {
          const res = await axios.post<AuthTokensDto>(
            `${env.API_URL}${API_PATHS.AUTH.REFRESH}`,
            { refreshToken }
          );
          useSessionStore.getState().setTokens(res.data.accessToken, res.data.refreshToken);
          original.headers.Authorization = `Bearer ${res.data.accessToken}`;
          return apiClient(original);
        } catch {
          useSessionStore.getState().clearSession();
        }
      } else {
        useSessionStore.getState().clearSession();
      }
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err: unknown, fallback = 'Произошла ошибка'): string {
  if (axios.isAxiosError<ApiErrorDto>(err)) {
    return err.response?.data?.message || err.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
