export type CurrencyCode =
  | 'RUB'
  | 'USD'
  | 'EUR'
  | 'TRY'
  | 'KZT'
  | 'BYN'
  | 'GBP'
  | 'CNY'
  | 'GEL'
  | 'AMD'
  | 'AED'
  | 'USDT';

export type BillingCycle = 'month' | 'year' | 'week';
export type SubscriptionStatus = 'active' | 'cancelled';
export type TrialReminderRule = '3-1' | '3' | '1';
export type SubReminderRule = '1' | '3' | '0';

export interface ApiErrorDto {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface AuthTokensDto {
  accessToken: string;
  refreshToken: string;
}

export interface UserProfileDto {
  id: string;
  name: string;
  email: string;
  tgLinked: boolean;
  tgHandle: string | null;
  tgNotifyEnabled: boolean;
  browserPushEnabled: boolean;
  trialRemind: TrialReminderRule;
  subRemind: SubReminderRule;
}

export interface AuthSessionDto {
  user: UserProfileDto;
  tokens: AuthTokensDto;
}

export interface RegisterRequestDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface TelegramAuthPayloadDto {
  id: number;
  first_name: string;
  username?: string;
  auth_date: number;
  hash: string;
}

export interface TelegramCodeAuthPayloadDto {
  code: string;
}

export interface UpdateProfileRequestDto {
  name?: string;
  trialRemind?: TrialReminderRule;
  subRemind?: SubReminderRule;
  browserPushEnabled?: boolean;
}

export interface ChangePasswordRequestDto {
  currentPassword: string;
  newPassword: string;
}

export interface TelegramLinkDto {
  botUrl: string;
  expiresAt: string;
  token: string;
  user: UserProfileDto;
}

export interface ParticipantDto {
  id: string;
  name: string;
  paid: boolean;
}

export interface SharedSubscriptionDto {
  totalPeople: number;
  participants: ParticipantDto[];
}

export interface SubscriptionDto {
  id: string;
  name: string;
  short: string;
  color: string;
  price: number;
  currency: CurrencyCode;
  cycle: BillingCycle;
  nextDate: string; // YYYY-MM-DD
  isTrial: boolean;
  trialDurationDays?: number | null;
  cancelledDate?: string | null;
  cardId: string | null;
  cancelUrl: string;
  guide: string;
  shared: SharedSubscriptionDto | null;
  status: SubscriptionStatus;
}

export interface OverviewSummaryDto {
  monthlyTotalRub: number;
  remainingThisMonthRub: number;
  activeCount: number;
  trialsCount: number;
}

export interface SubscriptionsListResponseDto {
  items: SubscriptionDto[];
  summary: OverviewSummaryDto;
}

export interface CreateSubscriptionDto {
  name: string;
  short?: string;
  color?: string;
  price: number;
  currency: CurrencyCode;
  cycle: BillingCycle;
  nextDate: string;
  isTrial: boolean;
  trialDurationDays?: number | null;
  cardId: string | null;
  cancelUrl?: string;
  guide?: string;
  isShared?: boolean;
  participantsCount?: number;
  participantNames?: string[];
}

export interface UpdateSubscriptionDto {
  name?: string;
  price?: number;
  currency?: CurrencyCode;
  cycle?: BillingCycle;
  nextDate?: string;
  isTrial?: boolean;
  cardId?: string | null;
  cancelUrl?: string;
  guide?: string;
  shared?: SharedSubscriptionDto | null;
  confirmUseUsedCard?: boolean;
}

export interface CardSummaryDto {
  id: string;
  name: string;
  last4: string;
  subscriptionsCount: number;
  monthlyTotalRub: number;
}

export interface CreateCardDto {
  name: string;
  last4?: string;
}

export interface PromoHistoryEntryDto {
  id: string;
  serviceName: string;
  cardId: string;
  createdAt: string;
}

export interface ServiceTemplateDto {
  id: string;
  name: string;
  short: string;
  color: string;
  price: number;
  currency: CurrencyCode;
  cycle?: BillingCycle;
  cancelUrl: string;
  guide: string;
  isCustom?: boolean;
}

export interface CreateServiceTemplateDto {
  name: string;
  short?: string;
  color?: string;
  price: number;
  currency: CurrencyCode;
  cycle?: BillingCycle;
  cancelUrl?: string;
  guide?: string;
}

export interface CurrencyInfoDto {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateToRub: number;
}

export interface CurrencyRatesDto {
  base: 'RUB';
  updatedAt: string;
  rates: Record<CurrencyCode, number>;
  currencies: CurrencyInfoDto[];
}

export interface CalendarDaySummaryDto {
  day: number;
  date: string;
  totalRub: number;
  hasTrial: boolean;
  hasCancelled: boolean;
  chargesCount: number;
  cancelledCount: number;
}

export interface CalendarChargeDto {
  occurrenceId: string;
  subscriptionId: string;
  chargeDate: string;
  isCancelledOccurrence?: boolean;
  subscription: SubscriptionDto;
}

export interface CalendarMonthDto {
  year: number;
  month: number; // 1-12
  days: CalendarDaySummaryDto[];
  charges: CalendarChargeDto[];
  summary: {
    chargesCount: number;
    totalRub: number;
  };
}

export const API_PATHS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    TELEGRAM: '/auth/telegram',
    DEMO: '/auth/demo',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
  PROFILE: {
    ME: '/profile',
    PASSWORD: '/profile/password',
    TG_LINK: '/profile/telegram/link',
    TG_NOTIFY: '/profile/telegram/notify',
    TG_TEST: '/profile/telegram/test',
  },
  SUBSCRIPTIONS: {
    LIST: '/subscriptions',
    CREATE: '/subscriptions',
    BY_ID: (id: string) => `/subscriptions/${id}`,
    ARCHIVE: (id: string) => `/subscriptions/${id}/archive`,
    RESTORE: (id: string) => `/subscriptions/${id}/restore`,
    PARTICIPANT: (subId: string, participantId: string) =>
      `/subscriptions/${subId}/participants/${participantId}`,
  },
  CALENDAR: {
    MONTH: '/calendar',
  },
  CARDS: {
    LIST: '/cards',
    CREATE: '/cards',
    BY_ID: (id: string) => `/cards/${id}`,
  },
  PROMO_HISTORY: {
    LIST: '/promo-history',
    MARK: '/promo-history',
  },
  CATALOG: {
    SERVICES: '/catalog/services',
    BY_ID: (id: string) => `/catalog/services/${id}`,
  },
  CURRENCIES: {
    RATES: '/currencies/rates',
  },
} as const;
