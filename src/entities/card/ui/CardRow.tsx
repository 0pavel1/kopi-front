import type { CardSummaryDto } from '@/shared/api';
import { formatRub } from '@/shared/lib';
import { CardLabelText } from '@/shared/ui';
import styles from './CardRow.module.css';

interface CardRowProps {
  card: CardSummaryDto;
  actionSlot?: React.ReactNode;
}

export function CardRow({ card, actionSlot }: CardRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.left}>
        <div className={styles.name}>
          <CardLabelText name={card.name} last4={card.last4} />
        </div>
        <div className={styles.meta}>
          <span className="num-inline">{card.subscriptionsCount}</span> подп. привязано
        </div>
      </div>
      <div className={styles.right}>
        <div className={styles.sum}>{formatRub(card.monthlyTotalRub)}/мес</div>
        {actionSlot}
      </div>
    </div>
  );
}
