import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  endOfMonth,
  format,
  getDay,
  getDaysInMonth,
  isAfter,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
  startOfMonth,
} from 'date-fns';
import { ru } from 'date-fns/locale';
import type { BillingCycle } from '@/shared/api';
import { env } from '@/shared/config';

export const DEMO_TODAY_ISO = '2026-11-12T12:00:00';

export function getReferenceToday(): Date {
  return env.USE_MOCK_API ? new Date(DEMO_TODAY_ISO) : startOfDay(new Date());
}

export const MONTH_NAMES_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
] as const;

export const MONTH_NAMES_PREPOSITIONAL = [
  'январе',
  'феврале',
  'марте',
  'апреле',
  'мае',
  'июне',
  'июле',
  'августе',
  'сентябре',
  'октябре',
  'ноябре',
  'декабре',
] as const;

export const MONTH_NAMES_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
] as const;

export function parseDateSafe(dateStr: string): Date {
  return parseISO(`${dateStr}T12:00:00`);
}

export function daysUntil(dateStr: string, today: Date = getReferenceToday()): number {
  return differenceInCalendarDays(parseDateSafe(dateStr), today);
}

export function addDaysToDateStr(days: number, baseDate: Date = getReferenceToday()): string {
  return format(addDays(baseDate, Math.max(0, Math.round(days))), 'yyyy-MM-dd');
}

export function isDateStrPast(dateStr: string, today: Date = getReferenceToday()): boolean {
  return isBefore(startOfDay(parseDateSafe(dateStr)), startOfDay(today));
}

export function isDateStrToday(dateStr: string, today: Date = getReferenceToday()): boolean {
  return isSameDay(parseDateSafe(dateStr), today);
}

export function formatRelativeDate(dateStr: string, today: Date = getReferenceToday()): string {
  const d = daysUntil(dateStr, today);
  if (d === 0) return 'Сегодня';
  if (d === 1) return 'Завтра';
  if (d > 1 && d <= 5) return `Через ${d} дн.`;
  return format(parseDateSafe(dateStr), 'd MMM', { locale: ru }).replace('.', '');
}

export function formatDayMonthLong(dateStr: string): string {
  return format(parseDateSafe(dateStr), 'd MMMM', { locale: ru });
}

export function formatShortTimelineDate(dateStr: string): { day: number; monthShort: string } {
  const dt = parseDateSafe(dateStr);
  const mon = format(dt, 'MMM', { locale: ru }).replace('.', '').slice(0, 3);
  return { day: dt.getDate(), monthShort: mon };
}

export function getCalendarStartOffset(year: number, monthIndex0: number): number {
  const firstDay = getDay(new Date(year, monthIndex0, 1));
  return firstDay === 0 ? 6 : firstDay - 1;
}

/**
 * Проецирует все даты списания подписки, попадающие в выбранный календарный месяц.
 * Триалы (`isTrial = true`) разовые — они не дублируются в будущих месяцах,
 * а отображаются только в месяц окончания пробного периода (`nextDate`).
 */
export function getChargeDatesInMonth(
  anchorDateStr: string,
  cycle: BillingCycle,
  year: number,
  monthIndex0: number,
  isTrial = false
): string[] {
  const anchor = parseDateSafe(anchorDateStr);
  const monthStart = startOfDay(startOfMonth(new Date(year, monthIndex0, 1)));
  const monthEnd = endOfMonth(monthStart);

  if (isAfter(anchor, monthEnd)) {
    return [];
  }

  if (isTrial) {
    return anchor.getFullYear() === year && anchor.getMonth() === monthIndex0
      ? [anchorDateStr]
      : [];
  }

  const results: string[] = [];
  const step = (dt: Date, n: number): Date => {
    if (cycle === 'week') return addWeeks(dt, n);
    if (cycle === 'year') return addYears(dt, n);
    return addMonths(dt, n);
  };

  if (cycle === 'week') {
    let cursor = anchor;
    let guard = 0;
    while (isBefore(cursor, monthStart) && guard < 500) {
      cursor = addWeeks(cursor, 1);
      guard++;
    }
    while (!isAfter(cursor, monthEnd) && guard < 520) {
      results.push(format(cursor, 'yyyy-MM-dd'));
      cursor = addWeeks(cursor, 1);
      guard++;
    }
    return results;
  }

  if (cycle === 'year') {
    if (anchor.getMonth() === monthIndex0 && year >= anchor.getFullYear()) {
      const clampedDay = Math.min(anchor.getDate(), getDaysInMonth(new Date(year, monthIndex0, 1)));
      const projected = new Date(year, monthIndex0, clampedDay, 12);
      if (!isBefore(projected, anchor)) {
        results.push(format(projected, 'yyyy-MM-dd'));
      }
    }
    return results;
  }

  // cycle === 'month'
  const monthsDiff = (year - anchor.getFullYear()) * 12 + (monthIndex0 - anchor.getMonth());
  if (monthsDiff >= 0) {
    const projected = step(anchor, monthsDiff);
    if (projected.getFullYear() === year && projected.getMonth() === monthIndex0) {
      results.push(format(projected, 'yyyy-MM-dd'));
    }
  }
  return results;
}
