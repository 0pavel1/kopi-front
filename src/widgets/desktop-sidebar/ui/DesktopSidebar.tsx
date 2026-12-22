import clsx from 'clsx';
import { Calendar, CreditCard, LayoutGrid, Plus, User } from 'lucide-react';
import { motion } from 'motion/react';
import { getInitialChar } from '@/shared/lib';
import { useUiStore, type NavTabPath } from '@/shared/model';
import { KopiLogo } from '@/shared/ui';
import { useProfileQuery } from '@/entities/session';
import styles from './DesktopSidebar.module.css';

interface DesktopSidebarProps {
  currentPath: string;
  onNavigate: (path: NavTabPath) => void;
}

const NAV_ITEMS: Array<{
  path: NavTabPath;
  label: string;
  Icon: typeof LayoutGrid;
}> = [
  { path: '/overview', label: 'Обзор', Icon: LayoutGrid },
  { path: '/calendar', label: 'Календарь', Icon: Calendar },
  { path: '/cards', label: 'Карты и архив', Icon: CreditCard },
  { path: '/profile', label: 'Профиль', Icon: User },
];

export function DesktopSidebar({ currentPath, onNavigate }: DesktopSidebarProps) {
  const openAddSheet = useUiStore((s) => s.openAddSheet);
  const { data: profile } = useProfileQuery();
  const initial = getInitialChar(profile?.name || 'Павел');

  return (
    <aside className={styles.sidebar} aria-label="Навигация">
      <div className={styles.brandRow}>
        <KopiLogo variant="header" />
      </div>

      <motion.button
        type="button"
        className={styles.addCta}
        whileTap={{ scale: 0.98 }}
        onClick={openAddSheet}
      >
        <Plus size={16} strokeWidth={2.4} />
        <span>Добавить подписку</span>
      </motion.button>

      <nav className={styles.navList} aria-label="Разделы">
        {NAV_ITEMS.map(({ path, label, Icon }) => {
          const isActive = currentPath === path;
          return (
            <button
              key={path}
              type="button"
              className={clsx(styles.navItem, isActive && styles.navItemActive)}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(path)}
            >
              {isActive && (
                <motion.span
                  layoutId="desktop-nav-active"
                  className={styles.navActiveBg}
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                />
              )}
              <span className={styles.navContent}>
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                <span>{label}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        className={clsx(styles.profileBtn, currentPath === '/profile' && styles.profileBtnActive)}
        onClick={() => onNavigate('/profile')}
      >
        <span className={styles.avatar}>{initial}</span>
        <span className={styles.profileMeta}>
          <div className={styles.profileName}>{profile?.name || 'Профиль'}</div>
          <div className={styles.profileSub}>{profile?.email || 'Уведомления и аккаунт'}</div>
        </span>
      </button>
    </aside>
  );
}
