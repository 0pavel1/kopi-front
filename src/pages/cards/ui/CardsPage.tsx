import { ArchivedSubscriptions } from '@/widgets/archived-subscriptions';
import { CardsManager } from '@/widgets/cards-manager';
import styles from './CardsPage.module.css';

export function CardsPage() {
  return (
    <section className={styles.layout}>
      <div>
        <CardsManager />
      </div>
      <div className={styles.archivedCol}>
        <ArchivedSubscriptions />
      </div>
    </section>
  );
}
