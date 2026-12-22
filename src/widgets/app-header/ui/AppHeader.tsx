import { motion } from 'motion/react';
import { getInitialChar } from '@/shared/lib';
import { KopiLogo } from '@/shared/ui';
import { useProfileQuery } from '@/entities/session';
import styles from './AppHeader.module.css';

interface AppHeaderProps {
  onProfileClick: () => void;
}

export function AppHeader({ onProfileClick }: AppHeaderProps) {
  const { data: profile } = useProfileQuery();
  const initial = getInitialChar(profile?.name || 'Павел');

  return (
    <header className={styles.topbar}>
      <div className={styles.brand}>
        <KopiLogo variant="header" />
      </div>
      <motion.button
        type="button"
        className={styles.avatarBtn}
        title="Профиль и уведомления"
        whileTap={{ scale: 0.92 }}
        onClick={onProfileClick}
      >
        <span>{initial}</span>
      </motion.button>
    </header>
  );
}
