import { addMonths, format } from 'date-fns';
import {
  CURRENCY_CATALOG,
  DEFAULT_RATES_TO_RUB,
  getChargeDatesInMonth,
  getMonthlyRub,
  getReferenceToday,
  getShortCode,
  getUserShare,
  normalizeServiceName,
  toRub,
} from '@/shared/lib';
import type {
  AuthSessionDto,
  CalendarChargeDto,
  CalendarDaySummaryDto,
  CalendarMonthDto,
  CardSummaryDto,
  CreateCardDto,
  CreateServiceTemplateDto,
  CreateSubscriptionDto,
  CurrencyRatesDto,
  OverviewSummaryDto,
  PromoHistoryEntryDto,
  ServiceTemplateDto,
  SubscriptionDto,
  UpdateProfileRequestDto,
  UpdateSubscriptionDto,
  UserProfileDto,
} from './contract';

interface RawCard {
  id: string;
  name: string;
  last4: string;
}

interface MockDatabaseState {
  user: UserProfileDto;
  cards: RawCard[];
  promoHistory: PromoHistoryEntryDto[];
  subscriptions: SubscriptionDto[];
  customTemplates: ServiceTemplateDto[];
}

const STORAGE_KEY = 'kopi_mock_db_v3';

const SERVICE_TEMPLATES: ServiceTemplateDto[] = [
  {
    id: 'yandex',
    name: 'Яндекс Плюс',
    short: 'Я+',
    color: '#7C3AED',
    price: 399,
    currency: 'RUB',
    cancelUrl: 'https://plus.yandex.ru/my',
    guide: 'Профиль Яндекс Плюс → «Управлять» → «Отменить подписку».',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT Plus',
    short: 'AI',
    color: '#10A37F',
    price: 20,
    currency: 'USD',
    cancelUrl: 'https://chatgpt.com/#settings/Subscription',
    guide: 'Settings → Subscription → Manage → Cancel Plan.',
  },
  {
    id: 'tg',
    name: 'Telegram Premium',
    short: 'TG',
    color: '#2563EB',
    price: 299,
    currency: 'RUB',
    cancelUrl: 'https://t.me/PremiumBot',
    guide: 'Команда /stop в @PremiumBot (или настройки Apple ID).',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    short: 'Sp',
    color: '#16A34A',
    price: 16.99,
    currency: 'USD',
    cancelUrl: 'https://www.spotify.com/account/subscription/',
    guide: 'Аккаунт Spotify → Управление подпиской → Отменить.',
  },
  {
    id: 'icloud',
    name: 'iCloud+ 200 ГБ',
    short: 'iC',
    color: '#0EA5E9',
    price: 149,
    currency: 'RUB',
    cancelUrl: 'https://apps.apple.com/account/subscriptions',
    guide: 'Настройки iPhone → Apple ID → Подписки → iCloud+.',
  },
  {
    id: 'vk',
    name: 'VK Музыка',
    short: 'VK',
    color: '#0077FF',
    price: 199,
    currency: 'RUB',
    cancelUrl: 'https://vk.com/settings?act=payments',
    guide: 'Настройки VK → Платежи и переводы → Подписки.',
  },
  {
    id: 'youtube',
    name: 'YouTube Premium',
    short: 'YT',
    color: '#DC2626',
    price: 13.99,
    currency: 'USD',
    cancelUrl: 'https://www.youtube.com/paid_memberships',
    guide: 'YouTube → Платные подписки → Управление → Отключить.',
  },
  {
    id: 'figma',
    name: 'Figma Pro',
    short: 'Fg',
    color: '#18181B',
    price: 15,
    currency: 'USD',
    cancelUrl: 'https://www.figma.com/files/recents-and-sharing/billing',
    guide: 'Admin → Billing → Cancel plan.',
  },
];

function createSeedDatabase(): MockDatabaseState {
  return {
    user: {
      id: 'u_1',
      name: 'Павел',
      email: 'demo@kopi.app',
      tgLinked: true,
      tgHandle: '@pavel_demo',
      tgNotifyEnabled: true,
      browserPushEnabled: false,
      trialRemind: '3-1',
      subRemind: '1',
    },
    cards: [
      { id: 'c1', name: 'Т-Банк Основная', last4: '4821' },
      { id: 'c2', name: 'Ozon Карта', last4: '9012' },
      { id: 'c3', name: 'Зарубежная Visa', last4: '1104' },
      { id: 'c4', name: 'Счет Apple ID', last4: '' },
    ],
    promoHistory: [
      { id: 'ph1', serviceName: 'Яндекс Плюс', cardId: 'c1', createdAt: '2026-10-01T10:00:00Z' },
      { id: 'ph2', serviceName: 'ChatGPT Plus', cardId: 'c3', createdAt: '2026-11-01T10:00:00Z' },
      { id: 'ph3', serviceName: 'Figma Pro', cardId: 'c3', createdAt: '2026-11-02T10:00:00Z' },
    ],
    subscriptions: [
      {
        id: 's1',
        name: 'ChatGPT Plus',
        short: 'AI',
        color: '#10A37F',
        price: 20,
        currency: 'USD',
        cycle: 'month',
        nextDate: '2026-11-14',
        isTrial: true,
        cardId: 'c3',
        cancelUrl: 'https://chatgpt.com/#settings/Subscription',
        guide: 'Settings → Subscription → Manage → Cancel Plan.',
        shared: null,
        status: 'active',
      },
      {
        id: 's2',
        name: 'Figma Pro',
        short: 'Fg',
        color: '#18181B',
        price: 15,
        currency: 'USD',
        cycle: 'month',
        nextDate: '2026-11-15',
        isTrial: true,
        cardId: 'c3',
        cancelUrl: 'https://www.figma.com/files/recents-and-sharing/billing',
        guide: 'Admin → Billing → Cancel plan.',
        shared: null,
        status: 'active',
      },
      {
        id: 's3',
        name: 'Яндекс Плюс',
        short: 'Я+',
        color: '#7C3AED',
        price: 399,
        currency: 'RUB',
        cycle: 'month',
        nextDate: '2026-11-18',
        isTrial: false,
        cardId: 'c1',
        cancelUrl: 'https://plus.yandex.ru/my',
        guide: 'Профиль Яндекс Плюс → «Управлять» → «Отменить подписку».',
        shared: {
          totalPeople: 4,
          participants: [
            { id: 'p1', name: 'Аня', paid: true },
            { id: 'p2', name: 'Максим', paid: false },
            { id: 'p3', name: 'Дима', paid: true },
          ],
        },
        status: 'active',
      },
      {
        id: 's4',
        name: 'Telegram Premium',
        short: 'TG',
        color: '#2563EB',
        price: 299,
        currency: 'RUB',
        cycle: 'month',
        nextDate: '2026-11-20',
        isTrial: false,
        cardId: 'c2',
        cancelUrl: 'https://t.me/PremiumBot',
        guide: 'Отправьте /stop в @PremiumBot.',
        shared: null,
        status: 'active',
      },
      {
        id: 's5',
        name: 'Spotify Family',
        short: 'Sp',
        color: '#16A34A',
        price: 16.99,
        currency: 'USD',
        cycle: 'month',
        nextDate: '2026-11-24',
        isTrial: false,
        cardId: 'c3',
        cancelUrl: 'https://www.spotify.com/account/subscription/',
        guide: 'Аккаунт Spotify → Управление подпиской → Отменить.',
        shared: {
          totalPeople: 4,
          participants: [
            { id: 'p4', name: 'Лера', paid: true },
            { id: 'p5', name: 'Саша', paid: true },
            { id: 'p6', name: 'Игорь', paid: false },
          ],
        },
        status: 'active',
      },
      {
        id: 's6',
        name: 'VK Музыка',
        short: 'VK',
        color: '#0077FF',
        price: 199,
        currency: 'RUB',
        cycle: 'month',
        nextDate: '2026-11-27',
        isTrial: false,
        cardId: 'c2',
        cancelUrl: 'https://vk.com/settings?act=payments',
        guide: 'Настройки VK → Платежи и переводы → Подписки.',
        shared: null,
        status: 'active',
      },
      {
        id: 's7',
        name: 'iCloud+ 200 ГБ',
        short: 'iC',
        color: '#0EA5E9',
        price: 149,
        currency: 'RUB',
        cycle: 'month',
        nextDate: '2026-12-05',
        isTrial: false,
        cardId: 'c4',
        cancelUrl: 'https://apps.apple.com/account/subscriptions',
        guide: 'Настройки iPhone → Apple ID → Подписки.',
        shared: null,
        status: 'active',
      },
      {
        id: 's8_ended',
        name: 'Кинопоиск',
        short: 'КП',
        color: '#EA580C',
        price: 299,
        currency: 'RUB',
        cycle: 'month',
        nextDate: '2026-11-08',
        cancelledDate: '2026-11-08',
        isTrial: false,
        cardId: 'c1',
        cancelUrl: 'https://plus.yandex.ru/my',
        guide: 'Яндекс Плюс → Управление → Отключить.',
        shared: null,
        status: 'cancelled',
      },
    ],
    customTemplates: [],
  };
}

function loadDb(): MockDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MockDatabaseState>;
      return {
        ...createSeedDatabase(),
        ...parsed,
        customTemplates: Array.isArray(parsed.customTemplates) ? parsed.customTemplates : [],
      };
    }
  } catch {
    // fallback to seed
  }
  const seed = createSeedDatabase();
  saveDb(seed);
  return seed;
}

function saveDb(db: MockDatabaseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage quota errors
  }
}

const db: MockDatabaseState = loadDb();

function recordPromoUsage(serviceName: string, cardId: string): void {
  const clean = serviceName.trim();
  if (!clean || !cardId) return;
  const key = normalizeServiceName(clean);
  const exists = db.promoHistory.some(
    (entry) => entry.cardId === cardId && normalizeServiceName(entry.serviceName) === key
  );
  if (!exists) {
    db.promoHistory.push({
      id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      serviceName: clean,
      cardId,
      createdAt: new Date().toISOString(),
    });
  }
}

function buildOverviewSummary(): OverviewSummaryDto {
  const active = db.subscriptions.filter((s) => s.status === 'active');
  const today = getReferenceToday();
  const monthlyTotalRub = active.reduce((sum, s) => sum + getMonthlyRub(s), 0);
  const remainingThisMonthRub = active
    .filter((s) => {
      const dt = new Date(`${s.nextDate}T12:00:00`);
      return dt.getMonth() === today.getMonth() && dt.getFullYear() === today.getFullYear() && dt >= today;
    })
    .reduce((sum, s) => sum + toRub(getUserShare(s), s.currency), 0);

  return {
    monthlyTotalRub: Math.round(monthlyTotalRub),
    remainingThisMonthRub: Math.round(remainingThisMonthRub),
    activeCount: active.length,
    trialsCount: active.filter((s) => s.isTrial).length,
  };
}

export const mockDb = {
  authSession(patch?: Partial<UserProfileDto>): AuthSessionDto {
    if (patch) {
      db.user = { ...db.user, ...patch };
      saveDb(db);
    }
    return {
      user: { ...db.user },
      tokens: {
        accessToken: `mock_access_${Date.now()}`,
        refreshToken: `mock_refresh_${Date.now()}`,
      },
    };
  },

  getProfile(): UserProfileDto {
    return { ...db.user };
  },

  updateProfile(dto: UpdateProfileRequestDto): UserProfileDto {
    db.user = { ...db.user, ...dto };
    saveDb(db);
    return { ...db.user };
  },

  linkTelegram(tgHandle = '@pavel_user'): UserProfileDto {
    db.user = {
      ...db.user,
      tgLinked: true,
      tgHandle,
      tgNotifyEnabled: true,
    };
    saveDb(db);
    return { ...db.user };
  },

  setTelegramNotify(enabled: boolean): UserProfileDto {
    db.user = { ...db.user, tgNotifyEnabled: enabled };
    saveDb(db);
    return { ...db.user };
  },

  getSubscriptions(status?: string) {
    const items = (
      status ? db.subscriptions.filter((s) => s.status === status) : db.subscriptions
    ).map((s) => ({
      ...s,
      shared: s.shared
        ? {
            ...s.shared,
            participants: s.shared.participants.map((p) => ({ ...p })),
          }
        : null,
    }));
    return {
      items,
      summary: buildOverviewSummary(),
    };
  },

  createSubscription(dto: CreateSubscriptionDto): SubscriptionDto {
    const totalPeople = Math.max(2, dto.participantsCount || 2);
    const created: SubscriptionDto = {
      id: `s_${Date.now()}`,
      name: dto.name.trim(),
      short: dto.short || getShortCode(dto.name),
      color: dto.color || '#18181B',
      price: Number(dto.price) || 0,
      currency: dto.currency,
      cycle: dto.cycle,
      nextDate: dto.nextDate,
      isTrial: dto.isTrial,
      trialDurationDays: dto.isTrial ? (dto.trialDurationDays ?? null) : null,
      cardId: dto.cardId || null,
      cancelUrl: dto.cancelUrl || '#',
      guide: (dto.guide || '').trim(),
      shared: dto.isShared
        ? {
            totalPeople,
            participants: Array.from({ length: totalPeople - 1 }, (_, idx) => ({
              id: `p_${Date.now()}_${idx + 1}`,
              name: (dto.participantNames?.[idx] || '').trim() || `Участник ${idx + 1}`,
              paid: false,
            })),
          }
        : null,
      status: 'active',
    };
    db.subscriptions.push(created);
    if (created.isTrial && created.cardId) {
      recordPromoUsage(created.name, created.cardId);
    }
    saveDb(db);
    return created;
  },

  updateSubscription(id: string, dto: UpdateSubscriptionDto): SubscriptionDto | null {
    const sub = db.subscriptions.find((s) => s.id === id);
    if (!sub) return null;
    const prevCardId = sub.cardId;
    const { shared, ...rest } = dto;
    Object.assign(sub, rest);
    if (shared !== undefined) {
      if (!shared || shared.participants.length === 0) {
        sub.shared = null;
      } else {
        const cleanParticipants = shared.participants.map((p, idx) => ({
          id: p.id || `p_${Date.now()}_${idx + 1}`,
          name: p.name.trim() || `Участник ${idx + 1}`,
          paid: Boolean(p.paid),
        }));
        sub.shared = {
          totalPeople: cleanParticipants.length + 1,
          participants: cleanParticipants,
        };
      }
    }
    if (prevCardId && dto.cardId !== undefined && dto.cardId !== prevCardId) {
      recordPromoUsage(sub.name, prevCardId);
    }
    saveDb(db);
    return {
      ...sub,
      shared: sub.shared
        ? {
            ...sub.shared,
            participants: sub.shared.participants.map((p) => ({ ...p })),
          }
        : null,
    };
  },

  setSubscriptionStatus(id: string, status: 'active' | 'cancelled'): SubscriptionDto | null {
    const sub = db.subscriptions.find((s) => s.id === id);
    if (!sub) return null;
    sub.status = status;
    sub.cancelledDate = status === 'cancelled' ? format(getReferenceToday(), 'yyyy-MM-dd') : null;
    saveDb(db);
    return { ...sub };
  },

  toggleParticipant(subId: string, participantId: string, paid: boolean): SubscriptionDto | null {
    const sub = db.subscriptions.find((s) => s.id === subId);
    if (!sub || !sub.shared) return null;
    const participant = sub.shared.participants.find((p) => p.id === participantId);
    if (!participant) return null;
    participant.paid = paid;
    saveDb(db);
    return { ...sub };
  },

  deleteSubscription(id: string): boolean {
    const lenBefore = db.subscriptions.length;
    db.subscriptions = db.subscriptions.filter((s) => s.id !== id);
    saveDb(db);
    return db.subscriptions.length !== lenBefore;
  },

  getCards(): CardSummaryDto[] {
    const active = db.subscriptions.filter((s) => s.status === 'active');
    return db.cards.map((c) => {
      const linked = active.filter((s) => s.cardId === c.id);
      const sum = linked.reduce((acc, s) => acc + getMonthlyRub(s), 0);
      return {
        ...c,
        subscriptionsCount: linked.length,
        monthlyTotalRub: Math.round(sum),
      };
    });
  },

  createCard(dto: CreateCardDto): CardSummaryDto {
    const created: RawCard = {
      id: `c_${Date.now()}`,
      name: dto.name.trim(),
      last4: (dto.last4 || '').trim(),
    };
    db.cards.push(created);
    saveDb(db);
    return {
      ...created,
      subscriptionsCount: 0,
      monthlyTotalRub: 0,
    };
  },

  deleteCard(cardId: string): boolean {
    const before = db.cards.length;
    db.cards = db.cards.filter((c) => c.id !== cardId);
    db.subscriptions.forEach((s) => {
      if (s.cardId === cardId) s.cardId = null;
    });
    saveDb(db);
    return db.cards.length !== before;
  },

  getPromoHistory(serviceName?: string): PromoHistoryEntryDto[] {
    if (!serviceName) return [...db.promoHistory];
    const key = normalizeServiceName(serviceName);
    return db.promoHistory.filter((e) => normalizeServiceName(e.serviceName) === key);
  },

  markPromo(serviceName: string, cardId: string): PromoHistoryEntryDto {
    recordPromoUsage(serviceName, cardId);
    saveDb(db);
    const key = normalizeServiceName(serviceName);
    return (
      db.promoHistory.find(
        (e) => e.cardId === cardId && normalizeServiceName(e.serviceName) === key
      ) ?? {
        id: `ph_${Date.now()}`,
        serviceName,
        cardId,
        createdAt: new Date().toISOString(),
      }
    );
  },

  unmarkPromo(serviceName: string, cardId: string): void {
    const key = normalizeServiceName(serviceName);
    db.promoHistory = db.promoHistory.filter(
      (e) => !(e.cardId === cardId && normalizeServiceName(e.serviceName) === key)
    );
    saveDb(db);
  },

  getTemplates(query?: string): ServiceTemplateDto[] {
    const all = [...db.customTemplates, ...SERVICE_TEMPLATES];
    const q = (query || '').trim().toLowerCase();
    if (!q) return all;
    return all.filter((t) => t.name.toLowerCase().includes(q));
  },

  createTemplate(dto: CreateServiceTemplateDto): ServiceTemplateDto {
    const cleanName = dto.name.trim();
    const key = normalizeServiceName(cleanName);
    const existing = db.customTemplates.find((t) => normalizeServiceName(t.name) === key);
    if (existing) {
      existing.name = cleanName;
      existing.short = dto.short || getShortCode(cleanName);
      existing.color = dto.color || existing.color || '#18181B';
      existing.price = Number(dto.price) || 0;
      existing.currency = dto.currency;
      existing.cycle = dto.cycle || 'month';
      existing.cancelUrl = dto.cancelUrl?.trim() || '';
      existing.guide = dto.guide?.trim() || '';
      saveDb(db);
      return { ...existing };
    }

    const created: ServiceTemplateDto = {
      id: `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      short: dto.short || getShortCode(cleanName),
      color: dto.color || '#18181B',
      price: Number(dto.price) || 0,
      currency: dto.currency,
      cycle: dto.cycle || 'month',
      cancelUrl: dto.cancelUrl?.trim() || '',
      guide: dto.guide?.trim() || '',
      isCustom: true,
    };
    db.customTemplates.unshift(created);
    saveDb(db);
    return { ...created };
  },

  deleteTemplate(id: string): boolean {
    const lenBefore = db.customTemplates.length;
    db.customTemplates = db.customTemplates.filter((t) => t.id !== id);
    saveDb(db);
    return db.customTemplates.length !== lenBefore;
  },

  getRates(): CurrencyRatesDto {
    return {
      base: 'RUB',
      updatedAt: format(addMonths(new Date(), 0), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      rates: { ...DEFAULT_RATES_TO_RUB },
      currencies: CURRENCY_CATALOG.map((c) => ({
        ...c,
        rateToRub: DEFAULT_RATES_TO_RUB[c.code],
      })),
    };
  },

  getCalendarMonth(year: number, month1Based: number): CalendarMonthDto {
    const monthIndex0 = month1Based - 1;
    const active = db.subscriptions.filter((s) => s.status === 'active');
    const cancelled = db.subscriptions.filter((s) => s.status === 'cancelled');
    const charges: CalendarChargeDto[] = [];

    for (const sub of active) {
      const dates = getChargeDatesInMonth(sub.nextDate, sub.cycle, year, monthIndex0, sub.isTrial);
      for (const dateStr of dates) {
        charges.push({
          occurrenceId: `${sub.id}_${dateStr}`,
          subscriptionId: sub.id,
          chargeDate: dateStr,
          isCancelledOccurrence: false,
          subscription: { ...sub, nextDate: dateStr },
        });
      }
    }

    const cancelledInMonth: CalendarChargeDto[] = [];
    for (const sub of cancelled) {
      const endDateStr = sub.cancelledDate || sub.nextDate;
      const dt = new Date(`${endDateStr}T12:00:00`);
      if (dt.getFullYear() === year && dt.getMonth() === monthIndex0) {
        cancelledInMonth.push({
          occurrenceId: `cancelled_${sub.id}_${endDateStr}`,
          subscriptionId: sub.id,
          chargeDate: endDateStr,
          isCancelledOccurrence: true,
          subscription: { ...sub, nextDate: endDateStr },
        });
      }
    }

    const dayMap = new Map<number, CalendarDaySummaryDto>();
    for (const ch of charges) {
      const dayNum = Number(ch.chargeDate.split('-')[2]);
      const rub = toRub(getUserShare(ch.subscription), ch.subscription.currency);
      const existing = dayMap.get(dayNum);
      if (existing) {
        existing.totalRub += rub;
        existing.hasTrial = existing.hasTrial || ch.subscription.isTrial;
        existing.chargesCount += 1;
      } else {
        dayMap.set(dayNum, {
          day: dayNum,
          date: ch.chargeDate,
          totalRub: rub,
          hasTrial: ch.subscription.isTrial,
          hasCancelled: false,
          chargesCount: 1,
          cancelledCount: 0,
        });
      }
    }

    for (const ch of cancelledInMonth) {
      const dayNum = Number(ch.chargeDate.split('-')[2]);
      const existing = dayMap.get(dayNum);
      if (existing) {
        existing.hasCancelled = true;
        existing.cancelledCount += 1;
      } else {
        dayMap.set(dayNum, {
          day: dayNum,
          date: ch.chargeDate,
          totalRub: 0,
          hasTrial: false,
          hasCancelled: true,
          chargesCount: 0,
          cancelledCount: 1,
        });
      }
    }

    const allCharges = [...charges, ...cancelledInMonth].sort((a, b) =>
      a.chargeDate.localeCompare(b.chargeDate)
    );

    const days = Array.from(dayMap.values()).map((d) => ({
      ...d,
      totalRub: Math.round(d.totalRub),
    }));
    const totalRub = Math.round(days.reduce((acc, d) => acc + d.totalRub, 0));

    return {
      year,
      month: month1Based,
      days,
      charges: allCharges,
      summary: {
        chargesCount: charges.length,
        totalRub,
      },
    };
  },
};
