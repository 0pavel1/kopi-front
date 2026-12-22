import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { getDaysInMonth } from 'date-fns';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  formatRub,
  getCalendarStartOffset,
  isDateStrPast,
  isDateStrToday,
  MONTH_NAMES_GENITIVE,
  MONTH_NAMES_NOMINATIVE,
} from '@/shared/lib';
import { useUiStore } from '@/shared/model';
import { Button, Collapsible, EmptyState, SectionHeader, Skeleton } from '@/shared/ui';
import { useCardsQuery } from '@/entities/card';
import { useCurrencyRatesQuery } from '@/entities/currency';
import { SubscriptionTimelineRow, useCalendarMonthQuery } from '@/entities/subscription';
import styles from './CalendarHeatmap.module.css';

const MONTH_SHORT_LABELS = [
  'Янв',
  'Фев',
  'Мар',
  'Апр',
  'Май',
  'Июн',
  'Июл',
  'Авг',
  'Сен',
  'Окт',
  'Ноя',
  'Дек',
] as const;

interface CalendarHeatmapProps {
  year: number;
  month1Based: number;
  selectedDay: number | null;
  onChangeMonth: (year: number, month1Based: number) => void;
  onSelectDay: (day: number | null) => void;
}

const gridSlideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 28 : dir < 0 ? -28 : 0,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -28 : dir < 0 ? 28 : 0,
    opacity: 0,
  }),
};

export function CalendarHeatmap({
  year,
  month1Based,
  selectedDay,
  onChangeMonth,
  onSelectDay,
}: CalendarHeatmapProps) {
  const monthIdx0 = month1Based - 1;
  const { data: cal, isLoading, isFetching } = useCalendarMonthQuery(year, month1Based);
  const { data: cards = [] } = useCardsQuery();
  const { data: ratesData } = useCurrencyRatesQuery();
  const openDetail = useUiStore((s) => s.openDetail);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(year);
  const [slideDir, setSlideDir] = useState(0);

  const hasExactMonthData = Boolean(cal && cal.year === year && cal.month === month1Based);
  const isMonthPending = isLoading || (!hasExactMonthData && isFetching);

  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const daySummaryMap = useMemo(() => {
    if (!hasExactMonthData || !cal) return new Map();
    return new Map(cal.days.map((d) => [d.day, d]));
  }, [cal, hasExactMonthData]);

  const startOffset = getCalendarStartOffset(year, monthIdx0);
  const daysInMonth = getDaysInMonth(new Date(year, monthIdx0, 1));
  const prevMonthDays = getDaysInMonth(
    new Date(monthIdx0 === 0 ? year - 1 : year, monthIdx0 === 0 ? 11 : monthIdx0 - 1, 1)
  );
  // Если месяц целиком помещается в 4 строки (<= 28 ячеек с учётом отступа),
  // сдвигаем его на вторую строку (+7 ячеек предыдущего месяца сверху).
  const leadingCount = startOffset + daysInMonth <= 28 ? startOffset + 7 : startOffset;
  const trailingCount = Math.max(0, 42 - leadingCount - daysInMonth);

  const visibleCharges = useMemo(() => {
    if (!hasExactMonthData || !cal) return [];
    if (selectedDay === null) return cal.charges;
    const target = `${year}-${String(month1Based).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    return cal.charges.filter((c) => c.chargeDate === target);
  }, [cal, hasExactMonthData, selectedDay, year, month1Based]);

  const navigateMonth = (nextY: number, nextM: number) => {
    const currentLinear = year * 12 + month1Based;
    const nextLinear = nextY * 12 + nextM;
    setSlideDir(nextLinear > currentLinear ? 1 : nextLinear < currentLinear ? -1 : 0);
    setPickerOpen(false);
    onChangeMonth(nextY, nextM);
  };

  const handlePrev = () => {
    if (month1Based === 1) navigateMonth(year - 1, 12);
    else navigateMonth(year, month1Based - 1);
  };

  const handleNext = () => {
    if (month1Based === 12) navigateMonth(year + 1, 1);
    else navigateMonth(year, month1Based + 1);
  };

  const togglePicker = () => {
    setPickerYear(year);
    setPickerOpen((v) => !v);
  };

  const monthLower = MONTH_NAMES_NOMINATIVE[monthIdx0].toLowerCase();
  const monthGenitive = MONTH_NAMES_GENITIVE[monthIdx0];

  return (
    <div className={styles.layout}>
      <div className={styles.calendarCol}>
        <div className={styles.card}>
        <div className={styles.header}>
          <Button variant="icon" aria-label="Предыдущий месяц" onClick={handlePrev}>
            <ChevronLeft size={18} strokeWidth={2} />
          </Button>

          <button
            type="button"
            className={styles.monthTrigger}
            aria-expanded={pickerOpen}
            onClick={togglePicker}
          >
            <span>
              {MONTH_NAMES_NOMINATIVE[monthIdx0]}{' '}
              <span className="num-inline-semib">{year}</span>
            </span>
            <motion.span
              className={styles.monthChevron}
              animate={{ rotate: pickerOpen ? 180 : 0 }}
              transition={{ duration: 0.16 }}
            >
              <ChevronDown size={15} strokeWidth={2.2} />
            </motion.span>
          </button>

          <Button variant="icon" aria-label="Следующий месяц" onClick={handleNext}>
            <ChevronRight size={18} strokeWidth={2} />
          </Button>
        </div>

        <Collapsible open={pickerOpen}>
          <div className={styles.pickerSlot}>
            <div className={styles.pickerBox}>
              <div className={styles.pickerYearRow}>
                <Button
                  variant="icon"
                  aria-label="Предыдущий год"
                  onClick={() => setPickerYear((y) => y - 1)}
                >
                  <ChevronLeft size={16} />
                </Button>
                <span className={styles.pickerYearLabel}>{pickerYear}</span>
                <Button
                  variant="icon"
                  aria-label="Следующий год"
                  onClick={() => setPickerYear((y) => y + 1)}
                >
                  <ChevronRight size={16} />
                </Button>
              </div>

              <div className={styles.pickerMonthsGrid}>
                {MONTH_SHORT_LABELS.map((label, idx) => {
                  const m1 = idx + 1;
                  const isCurrentSelected = pickerYear === year && m1 === month1Based;
                  return (
                    <button
                      key={label}
                      type="button"
                      className={clsx(
                        styles.pickerMonthBtn,
                        isCurrentSelected && styles.pickerMonthBtnActive
                      )}
                      onClick={() => navigateMonth(pickerYear, m1)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Collapsible>

        <div className={styles.weekdays}>
          <span>Пн</span>
          <span>Вт</span>
          <span>Ср</span>
          <span>Чт</span>
          <span>Пт</span>
          <span>Сб</span>
          <span>Вс</span>
        </div>

        <div className={styles.gridStage}>
          <AnimatePresence mode="popLayout" custom={slideDir} initial={false}>
            <motion.div
              key={`${year}-${month1Based}`}
              custom={slideDir}
              variants={gridSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className={clsx(styles.grid, isMonthPending && styles.gridLoading)}
            >
              {Array.from({ length: leadingCount }, (_, idx) => {
                const prevDay = prevMonthDays - leadingCount + idx + 1;
                return (
                  <div key={`lead-${prevDay}`} className={styles.outsideCell} aria-hidden="true">
                    {prevDay}
                  </div>
                );
              })}

              {Array.from({ length: daysInMonth }, (_, idx) => {
                const day = idx + 1;
                const dateStr = `${year}-${String(month1Based).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isPast = isDateStrPast(dateStr);
                const isToday = isDateStrToday(dateStr);
                const info = daySummaryMap.get(day);
                const sumRub = info?.totalRub ?? 0;
                const hasTrial = info?.hasTrial ?? false;
                const hasCancelled = info?.hasCancelled ?? false;
                const hasSub = (info?.chargesCount ?? 0) > 0;
                const isSelected = selectedDay === day;

                const shortAmt =
                  sumRub >= 1000
                    ? `${(sumRub / 1000).toFixed(1)}к`
                    : sumRub > 0
                      ? `${Math.round(sumRub)}`
                      : '';

                return (
                  <motion.button
                    key={day}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    className={clsx(
                      styles.dayCell,
                      isPast && styles.isPast,
                      isToday && styles.isToday,
                      hasCancelled && !hasSub && styles.hasCancelled,
                      hasTrial && styles.hasTrial,
                      !hasTrial && sumRub >= 1000 && styles.hasHeavy,
                      !hasTrial && sumRub < 1000 && hasSub && styles.hasSub,
                      isSelected && styles.selected
                    )}
                    onClick={() => onSelectDay(isSelected ? null : day)}
                  >
                    <span>{day}</span>
                    {shortAmt ? (
                      <span className={styles.heatAmt}>{shortAmt}</span>
                    ) : hasCancelled ? (
                      <span className={styles.cancelledDot} title="Подписка завершена" />
                    ) : null}
                  </motion.button>
                );
              })}

              {Array.from({ length: trailingCount }, (_, idx) => {
                const nextDay = idx + 1;
                return (
                  <div key={`tail-${nextDay}`} className={styles.outsideCell} aria-hidden="true">
                    {nextDay}
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={styles.summaryBar}>
          {isMonthPending ? (
            <>
              <Skeleton width={128} height={14} radius={6} />
              <Skeleton width={88} height={14} radius={6} />
            </>
          ) : (
            <>
              <span>
                Списаний в месяце: <strong>{cal?.summary.chargesCount ?? 0}</strong>
              </span>
              <span>
                Итого: <strong>{formatRub(cal?.summary.totalRub ?? 0)}</strong>
              </span>
            </>
          )}
        </div>

        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.legendSwatchToday} />
            Сегодня
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendSwatchTrial} />
            Триал
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendSwatchCancelled} />
            Завершена
          </span>
        </div>
        </div>
      </div>

      <div>
        <div className={styles.chargesHeaderWrap}>
          <SectionHeader
            title={
              selectedDay !== null
                ? `Списания ${selectedDay} ${monthGenitive}`
                : `Все списания: ${monthLower}`
            }
            action={
              selectedDay !== null ? (
                <Button variant="text" onClick={() => onSelectDay(null)}>
                  Показать все
                </Button>
              ) : undefined
            }
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
        {isMonthPending ? (
          <motion.div
            key={`loading-${year}-${month1Based}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <Skeleton height={58} radius={14} />
            <Skeleton height={58} radius={14} />
            <Skeleton height={58} radius={14} />
          </motion.div>
        ) : visibleCharges.length === 0 ? (
          <motion.div
            key={`empty-${year}-${month1Based}-${selectedDay ?? 'all'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
          >
            <EmptyState>На эту дату списаний нет</EmptyState>
          </motion.div>
        ) : (
          <motion.div
            key={`charges-${year}-${month1Based}-${selectedDay ?? 'all'}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            style={{ display: 'flex', flexDirection: 'column' }}
          >
            {visibleCharges.map((item, idx) => (
              <SubscriptionTimelineRow
                key={item.occurrenceId}
                subscription={item.subscription}
                card={
                  item.subscription.cardId ? cardMap.get(item.subscription.cardId) ?? null : null
                }
                rates={ratesData?.rates}
                index={idx}
                isCancelledOccurrence={Boolean(item.isCancelledOccurrence)}
                onSelect={(s) => openDetail(s.id, s.cardId)}
              />
            ))}
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
}
