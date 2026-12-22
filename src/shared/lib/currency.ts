import type { BillingCycle, CurrencyCode, SubscriptionDto } from '@/shared/api';

export const DEFAULT_RATES_TO_RUB: Record<CurrencyCode, number> = {
  RUB: 1,
  USD: 97,
  EUR: 105,
  TRY: 2.85,
  KZT: 0.2,
  BYN: 29.5,
  GBP: 124,
  CNY: 13.5,
  GEL: 35.5,
  AMD: 0.25,
  AED: 26.4,
  USDT: 97,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  RUB: '₽',
  USD: '$',
  EUR: '€',
  TRY: '₺',
  KZT: '₸',
  BYN: 'Br',
  GBP: '£',
  CNY: '¥',
  GEL: '₾',
  AMD: '֏',
  AED: 'AED',
  USDT: '₮',
};

export const CURRENCY_CATALOG: Array<{ code: CurrencyCode; symbol: string; name: string }> = [
  { code: 'RUB', symbol: '₽', name: 'Российский рубль' },
  { code: 'USD', symbol: '$', name: 'Доллар США' },
  { code: 'EUR', symbol: '€', name: 'Евро' },
  { code: 'TRY', symbol: '₺', name: 'Турецкая лира' },
  { code: 'KZT', symbol: '₸', name: 'Казахстанский тенге' },
  { code: 'BYN', symbol: 'Br', name: 'Белорусский рубль' },
  { code: 'GBP', symbol: '£', name: 'Фунт стерлингов' },
  { code: 'CNY', symbol: '¥', name: 'Китайский юань' },
  { code: 'GEL', symbol: '₾', name: 'Грузинский лари' },
  { code: 'AMD', symbol: '֏', name: 'Армянский драм' },
  { code: 'AED', symbol: 'AED', name: 'Дирхам ОАЭ' },
  { code: 'USDT', symbol: '₮', name: 'Tether USDT' },
];

export function toRub(
  amount: number,
  currency: CurrencyCode,
  rates: Record<CurrencyCode, number> = DEFAULT_RATES_TO_RUB
): number {
  return amount * (rates[currency] ?? 1);
}

export function getUserShare(sub: Pick<SubscriptionDto, 'price' | 'shared'>): number {
  return sub.shared ? sub.price / Math.max(1, sub.shared.totalPeople) : sub.price;
}

export function normalizeCycleToMonthly(amountRub: number, cycle: BillingCycle): number {
  if (cycle === 'year') return amountRub / 12;
  if (cycle === 'week') return amountRub * 4.33;
  return amountRub;
}

export function getMonthlyRub(
  sub: Pick<SubscriptionDto, 'price' | 'currency' | 'cycle' | 'shared'>,
  rates: Record<CurrencyCode, number> = DEFAULT_RATES_TO_RUB
): number {
  const rub = toRub(getUserShare(sub), sub.currency, rates);
  return normalizeCycleToMonthly(rub, sub.cycle);
}

export function formatMoney(amount: number, currency: CurrencyCode = 'RUB'): string {
  const val = currency === 'RUB' ? Math.round(amount) : Number(amount.toFixed(2));
  return `${val.toLocaleString('ru-RU')} ${CURRENCY_SYMBOLS[currency] || currency}`;
}

export function formatRub(amount: number): string {
  return `${Math.round(amount).toLocaleString('ru-RU')} ₽`;
}
