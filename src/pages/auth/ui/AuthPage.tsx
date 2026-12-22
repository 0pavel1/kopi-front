import { motion } from 'motion/react';
import { KopiLogo } from '@/shared/ui';
import { AuthCard } from '@/features/auth';
import styles from './AuthPage.module.css';

export function AuthPage() {
  return (
    <motion.section
      className={styles.authScreen}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className={styles.top}>
        <div className={styles.logoWrap}>
          <KopiLogo variant="auth" />
        </div>
        <p className={styles.subtitle}>
          Все подписки, карты и пробные периоды под контролем. Напоминания придут в Telegram до
          списания.
        </p>
      </div>

      <AuthCard />
    </motion.section>
  );
}
