import { useMemo } from 'react';
import { daysUntil } from '@/shared/lib';
import { useUiStore } from '@/shared/model';
import { SectionHeader, Skeleton } from '@/shared/ui';
import { UrgentTrialCard, useSubscriptionsQuery } from '@/entities/subscription';

export function UrgentTrials() {
  const { data, isLoading } = useSubscriptionsQuery();
  const openDetail = useUiStore((s) => s.openDetail);

  const urgentTrials = useMemo(() => {
    const items = data?.items ?? [];
    return items
      .filter((s) => {
        if (s.status !== 'active' || !s.isTrial) return false;
        const d = daysUntil(s.nextDate);
        return d >= 0 && d <= 3;
      })
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  }, [data?.items]);

  if (isLoading) {
    return (
      <div style={{ marginBottom: 22 }}>
        <SectionHeader title="Горящие триалы" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Skeleton height={66} radius={14} />
          <Skeleton height={66} radius={14} />
        </div>
      </div>
    );
  }

  if (urgentTrials.length === 0) return null;

  return (
    <div style={{ marginBottom: 22 }}>
      <SectionHeader title="Горящие триалы" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {urgentTrials.map((sub, idx) => (
          <UrgentTrialCard
            key={sub.id}
            subscription={sub}
            index={idx}
            onSelect={(s) => openDetail(s.id, s.cardId)}
          />
        ))}
      </div>
    </div>
  );
}
