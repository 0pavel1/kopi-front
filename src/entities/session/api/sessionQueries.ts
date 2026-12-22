import { useQuery } from '@tanstack/react-query';
import { API_PATHS, apiClient, type UserProfileDto } from '@/shared/api';
import { useSessionStore } from '@/shared/model';

export const sessionQueryKeys = {
  all: ['session'] as const,
  profile: () => [...sessionQueryKeys.all, 'profile'] as const,
};

export async function fetchProfile(): Promise<UserProfileDto> {
  const { data } = await apiClient.get<UserProfileDto>(API_PATHS.PROFILE.ME);
  return data;
}

export function useProfileQuery() {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: sessionQueryKeys.profile(),
    queryFn: fetchProfile,
    enabled: isAuthenticated,
  });
}
