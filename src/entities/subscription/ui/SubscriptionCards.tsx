import clsx from 'clsx';
import { motion } from 'motion/react';
import type { CurrencyCode, SubscriptionDto } from '@/shared/api';
import {
  daysUntil,
  formatMoney,
  formatRub,
  formatShortTimelineDate,
  getUserShare,
  isDateStrPast,
  toRub,
} from '@/shared/lib';
import { Badge, CardLabelText, ServiceAvatar } from '@/shared/ui';
import styles from './SubscriptionCards.module.css';

export interface SimpleCardRef {
  name: string;
  last4?: string;
}

interface TimelineRowProps {
  subscription: SubscriptionDto;
  card?: SimpleCardRef | null;
  rates?: Record<CurrencyCode, number>;
  index?: number;
  isCancelledOccurrence?: boolean;
  isNextUpcoming?: boolean;
  onSelect: (sub: SubscriptionDto) => void;
}

export function SubscriptionTimelineRow({
  subscription,
  card,
  rates,
  index = 0,
  isCancelledOccurrence = false,
  isNextUpcoming = false,
  onSelect,
}: TimelineRowProps) {
  const share = getUserShare(subscription);
  const rubVal = rates ? toRub(share, subscription.currency, rates) : null;
  const { day, monthShort } = formatShortTimelineDate(subscription.nextDate);
  const isPast = !isCancelledOccurrence && isDateStrPast(subscription.nextDate);

  const subLabel = isCancelledOccurrence
    ? 'Подписка завершена'
    : subscription.shared
      ? `доля из ${formatMoney(subscription.price, subscription.currency)}`
      : subscription.currency !== 'RUB' && rubVal !== null
        ? `~${formatRub(rubVal)}`
        : isPast
          ? 'прошло'
          : '';

  return (
    <motion.div
      className={clsx(
        styles.timelineRow,
        isPast && styles.timelineRowPast,
        isNextUpcoming && styles.timelineRowNext,
        isCancelledOccurrence && styles.timelineRowCancelled
      )}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.035, 0.24) }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onSelect(subscription)}
    >
      <div className={styles.timelineDate}>
        <span className={styles.timelineDay}>{day}</span>
        <span className={styles.timelineMon}>{monthShort}</span>
      </div>

      <div className={styles.timelineAxis}>
        <div className={clsx(styles.timelineLine, styles.timelineLineTop)} />
        <div
          className={clsx(
            styles.timelineDot,
            isPast && styles.timelineDotPast,
            subscription.isTrial && !isPast && styles.timelineDotTrial,
            isNextUpcoming && !subscription.isTrial && styles.timelineDotNext,
            isCancelledOccurrence && styles.timelineDotCancelled
          )}
        />
        <div className={clsx(styles.timelineLine, styles.timelineLineBottom)} />
      </div>

      <div className={styles.timelineCard}>
        <div className={styles.info}>
          <div className={styles.nameRow}>
            <span className={styles.name}>{subscription.name}</span>
            {isCancelledOccurrence ? (
              <Badge variant="neutral">Завершена</Badge>
            ) : (
              subscription.isTrial && <Badge variant="amber">Триал</Badge>
            )}
          </div>
          <div className={styles.meta}>
            <CardLabelText name={card?.name ?? ''} last4={card?.last4} />
          </div>
        </div>
        <div className={styles.right}>
          <div className={styles.price}>{formatMoney(share, subscription.currency)}</div>
          {subLabel && <div className={styles.priceSub}>{subLabel}</div>}
        </div>
      </div>
    </motion.div>
  );
}

interface UrgentTrialCardProps {
  subscription: SubscriptionDto;
  index?: number;
  onSelect: (sub: SubscriptionDto) => void;
}

export function UrgentTrialCard({ subscription, index = 0, onSelect }: UrgentTrialCardProps) {
  const d = Math.max(0, daysUntil(subscription.nextDate));
  const num = String(d).padStart(2, '0');
  const unit = d === 1 ? 'день' : 'дня';

  return (
    <motion.div
      className={styles.trialCard}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(subscription)}
    >
      <div className={styles.trialLeft}>
        <div className={styles.trialCounter}>
          <span className={styles.trialNum}>{num}</span>
          <span className={styles.trialUnit}>{unit}</span>
        </div>
        <div>
          <div className={styles.trialName}>{subscription.name}</div>
          <div className={styles.trialMeta}>
            Потом{' '}
            <span className="num-price-inline">
              {formatMoney(subscription.price, subscription.currency)}
            </span>
            /мес
          </div>
        </div>
      </div>
      {subscription.cancelUrl && subscription.cancelUrl !== '#' && (
        <a
          href={subscription.cancelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.trialBtn}
          onClick={(e) => e.stopPropagation()}
        >
          Отменить ↗
        </a>
      )}
    </motion.div>
  );
}

interface ArchivedSubRowProps {
  subscription: SubscriptionDto;
  restoreSlot?: React.ReactNode;
}

export function ArchivedSubRow({ subscription, restoreSlot }: ArchivedSubRowProps) {
  return (
    <div className={styles.archivedRow}>
      <div className={styles.archivedLeft}>
        <ServiceAvatar short={subscription.short} />
        <div className={styles.info}>
          <div className={styles.name}>{subscription.name}</div>
          <div className={styles.meta}>Отменена</div>
        </div>
      </div>
      {restoreSlot}
    </div>
  );
}
