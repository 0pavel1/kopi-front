import { motion } from 'motion/react';
import { formatRub, getReferenceToday, MONTH_NAMES_PREPOSITIONAL } from '@/shared/lib';
import { KopiWatermark, Skeleton } from '@/shared/ui';
import { useSubscriptionsQuery } from '@/entities/subscription';
import styles from './OverviewHero.module.css';

export function OverviewHero() {
  const { data, isLoading } = useSubscriptionsQuery();
  const summary = data?.summary;
  const today = getReferenceToday();
  const monthLabel = MONTH_NAMES_PREPOSITIONAL[today.getMonth()];

  return (
    <motion.div
      className={styles.heroCard}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <KopiWatermark
        style={{
          position: 'absolute',
          right: 16,
          top: 10,
          color: '#FFFFFF',
          opacity: 0.05,
          pointerEvents: 'none',
        }}
      />
      <div className={styles.topRow}>
        <span className={styles.label}>Расходы в {monthLabel}</span>
      </div>
      <div className={styles.amount}>
        {isLoading ? (
          <Skeleton width={175} height={32} radius={10} tone="dark" />
        ) : (
          `${formatRub(summary?.monthlyTotalRub ?? 0)}/мес`
        )}
      </div>
      <div className={styles.divider} />
      <div className={styles.metrics}>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Осталось списать</span>
          <span className={styles.metricVal}>
            {isLoading ? (
              <Skeleton width={76} height={16} radius={6} tone="dark" />
            ) : (
              formatRub(summary?.remainingThisMonthRub ?? 0)
            )}
          </span>
        </div>
        <div className={styles.metricSep} />
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Активных подписок</span>
          <span className={styles.metricValCount}>
            {isLoading ? (
              <Skeleton width={28} height={16} radius={6} tone="dark" />
            ) : (
              summary?.activeCount ?? 0
            )}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
