import { useQuery } from '@tanstack/react-query';
import {
  API_PATHS,
  apiClient,
  type CalendarMonthDto,
  type SubscriptionStatus,
  type SubscriptionsListResponseDto,
} from '@/shared/api';
import { useSessionStore } from '@/shared/model';

export const subscriptionQueryKeys = {
  all: ['subscriptions'] as const,
  list: (status?: SubscriptionStatus) => [...subscriptionQueryKeys.all, 'list', status ?? 'all'] as const,
  calendar: (year: number, month: number) => ['calendar', year, month] as const,
};

export async function fetchSubscriptions(
  status?: SubscriptionStatus
): Promise<SubscriptionsListResponseDto> {
  const { data } = await apiClient.get<SubscriptionsListResponseDto>(
    API_PATHS.SUBSCRIPTIONS.LIST,
    { params: status ? { status } : undefined }
  );
  return data;
}

export function useSubscriptionsQuery(status?: SubscriptionStatus) {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: subscriptionQueryKeys.list(status),
    queryFn: () => fetchSubscriptions(status),
    enabled: isAuthenticated,
  });
}

export async function fetchCalendarMonth(
  year: number,
  month1Based: number
): Promise<CalendarMonthDto> {
  const { data } = await apiClient.get<CalendarMonthDto>(API_PATHS.CALENDAR.MONTH, {
    params: { year, month: month1Based },
  });
  return data;
}

export function useCalendarMonthQuery(year: number, month1Based: number) {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: subscriptionQueryKeys.calendar(year, month1Based),
    queryFn: () => fetchCalendarMonth(year, month1Based),
    enabled: isAuthenticated,
  });
}
