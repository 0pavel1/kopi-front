import { Fragment, useMemo } from 'react';
import { formatDayMonthLong, getReferenceToday, isDateStrPast } from '@/shared/lib';
import { useUiStore } from '@/shared/model';
import { EmptyState, InlineNumText, SectionHeader, Skeleton } from '@/shared/ui';
import { useCardsQuery } from '@/entities/card';
import { useCurrencyRatesQuery } from '@/entities/currency';
import { SubscriptionTimelineRow, useSubscriptionsQuery } from '@/entities/subscription';
import { SubscriptionFilterBar, useOverviewFilterStore } from '@/features/subscription-filter';
import styles from './SubscriptionsTimeline.module.css';

export function SubscriptionsTimeline() {
  const { data: subsData, isLoading } = useSubscriptionsQuery();
  const { data: cards = [] } = useCardsQuery();
  const { data: ratesData } = useCurrencyRatesQuery();

  const filter = useOverviewFilterStore((s) => s.filter);
  const cardFilter = useOverviewFilterStore((s) => s.cardFilter);
  const openDetail = useUiStore((s) => s.openDetail);

  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const filtered = useMemo(() => {
    const active = (subsData?.items ?? [])
      .filter((s) => s.status === 'active')
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate));

    return active.filter((s) => {
      if (filter === 'trial' && !s.isTrial) return false;
      if (filter === 'shared' && !s.shared) return false;
      if (cardFilter !== 'all' && s.cardId !== cardFilter) return false;
      return true;
    });
  }, [subsData?.items, filter, cardFilter]);

  const firstUpcomingIdx = useMemo(
    () => filtered.findIndex((s) => !isDateStrPast(s.nextDate)),
    [filtered]
  );

  const today = getReferenceToday();
  const todayFormatted = formatDayMonthLong(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  );

  return (
    <>
      <SubscriptionFilterBar cards={cards} />

      <SectionHeader title="График списаний" />

      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Skeleton height={58} radius={14} />
          <Skeleton height={58} radius={14} />
          <Skeleton height={58} radius={14} />
          <Skeleton height={58} radius={14} />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState>Подписок по этому фильтру нет</EmptyState>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {filtered.map((sub, idx) => {
            const showTodayDivider = firstUpcomingIdx > 0 && idx === firstUpcomingIdx;
            const isNextUpcoming = idx === firstUpcomingIdx;
            return (
              <Fragment key={sub.id}>
                {showTodayDivider && (
                  <div className={styles.todayDivider}>
                    <div className={styles.todayLineCol}>
                      <span className={styles.todayDot} />
                    </div>
                    <div className={styles.todayPill}>
                      <span>Сегодня · </span>
                      <InlineNumText text={todayFormatted} mode="same" />
                    </div>
                  </div>
                )}
                <SubscriptionTimelineRow
                  subscription={sub}
                  card={sub.cardId ? cardMap.get(sub.cardId) ?? null : null}
                  rates={ratesData?.rates}
                  index={idx}
                  isNextUpcoming={isNextUpcoming}
                  onSelect={(s) => openDetail(s.id, s.cardId)}
                />
              </Fragment>
            );
          })}
        </div>
      )}
    </>
  );
}
