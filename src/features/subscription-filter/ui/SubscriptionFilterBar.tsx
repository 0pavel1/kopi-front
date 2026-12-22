import { useMemo } from 'react';
import type { CardSummaryDto } from '@/shared/api';
import { SegmentedControl, SelectDropdown, type SelectOption } from '@/shared/ui';
import { useOverviewFilterStore, type OverviewFilterType } from '../model/filterStore';
import styles from './SubscriptionFilterBar.module.css';

interface SubscriptionFilterBarProps {
  cards: CardSummaryDto[];
}

export function SubscriptionFilterBar({ cards }: SubscriptionFilterBarProps) {
  const filter = useOverviewFilterStore((s) => s.filter);
  const cardFilter = useOverviewFilterStore((s) => s.cardFilter);
  const setFilter = useOverviewFilterStore((s) => s.setFilter);
  const setCardFilter = useOverviewFilterStore((s) => s.setCardFilter);

  const cardOptions: Array<SelectOption<string>> = useMemo(
    () => [
      { value: 'all', label: 'Все карты' },
      ...cards.map((c) => ({ value: c.id, label: c.name })),
    ],
    [cards]
  );

  return (
    <div className={styles.bar}>
      <SegmentedControl<OverviewFilterType>
        layoutId="overview-filter-pills"
        variant="mini"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'Все' },
          { value: 'trial', label: 'Триалы' },
          { value: 'shared', label: 'Семья' },
        ]}
      />

      <SelectDropdown
        variant="pill"
        align="right"
        ariaLabel="Фильтр по карте"
        formatNumbers={false}
        value={cardFilter}
        options={cardOptions}
        onChange={setCardFilter}
      />
    </div>
  );
}
