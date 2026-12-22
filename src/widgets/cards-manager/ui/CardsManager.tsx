import { useUiStore } from '@/shared/model';
import { Button, EmptyState, SectionHeader, Skeleton } from '@/shared/ui';
import { CardRow, useCardsQuery } from '@/entities/card';
import { DeleteCardButton } from '@/features/card-manage';
import { useOverviewFilterStore } from '@/features/subscription-filter';

export function CardsManager() {
  const { data: cards = [], isLoading } = useCardsQuery();
  const openCardSheet = useUiStore((s) => s.openCardSheet);
  const resetCardIfMatches = useOverviewFilterStore((s) => s.resetCardIfMatches);

  return (
    <>
      <SectionHeader
        title="Мои карты и счета"
        action={
          <Button variant="text" onClick={openCardSheet}>
            + Добавить
          </Button>
        }
      />

      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Skeleton height={64} radius={14} />
          <Skeleton height={64} radius={14} />
          <Skeleton height={64} radius={14} />
        </div>
      ) : cards.length === 0 ? (
        <EmptyState>Карты еще не добавлены</EmptyState>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {cards.map((card) => (
            <CardRow
              key={card.id}
              card={card}
              actionSlot={
                <DeleteCardButton
                  cardId={card.id}
                  cardName={card.name}
                  onDeleted={resetCardIfMatches}
                />
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
