import { useMemo, useState } from 'react';
import { Button, EmptyState, SectionHeader, Skeleton } from '@/shared/ui';
import { ArchivedSubRow, useSubscriptionsQuery } from '@/entities/subscription';
import { useRestoreSubscriptionMutation } from '@/features/subscription-detail';

export function ArchivedSubscriptions() {
  const { data, isLoading } = useSubscriptionsQuery();
  const restoreMut = useRestoreSubscriptionMutation();
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const archived = useMemo(
    () => (data?.items ?? []).filter((s) => s.status === 'cancelled'),
    [data?.items]
  );

  return (
    <>
      <SectionHeader title="Отмененные (архив)" />
      {isLoading ? (
        <Skeleton height={60} radius={14} />
      ) : archived.length === 0 ? (
        <EmptyState>Отмененных подписок пока нет</EmptyState>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {archived.map((sub) => {
            const isRowPending = restoreMut.isPending && restoringId === sub.id;
            return (
              <ArchivedSubRow
                key={sub.id}
                subscription={sub}
                restoreSlot={
                  <Button
                    variant="text"
                    disabled={isRowPending}
                    onClick={async () => {
                      setRestoringId(sub.id);
                      try {
                        await restoreMut.mutateAsync({ id: sub.id, name: sub.name });
                      } finally {
                        setRestoringId(null);
                      }
                    }}
                  >
                    {isRowPending ? 'Возврат...' : 'Вернуть'}
                  </Button>
                }
              />
            );
          })}
        </div>
      )}
    </>
  );
}
