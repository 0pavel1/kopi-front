import { OverviewHero } from '@/widgets/overview-hero';
import { SubscriptionsTimeline } from '@/widgets/subscriptions-timeline';
import { UrgentTrials } from '@/widgets/urgent-trials';
import styles from './OverviewPage.module.css';

export function OverviewPage() {
  return (
    <section className={styles.layout}>
      <div className={styles.summaryCol}>
        <OverviewHero />
        <UrgentTrials />
      </div>
      <div>
        <SubscriptionsTimeline />
      </div>
    </section>
  );
}
