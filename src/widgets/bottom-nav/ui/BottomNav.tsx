import clsx from 'clsx';
import { Calendar, CreditCard, LayoutGrid, Plus, User } from 'lucide-react';
import { motion } from 'motion/react';
import { useUiStore, type NavTabPath } from '@/shared/model';
import styles from './BottomNav.module.css';

export type { NavTabPath };

interface BottomNavProps {
  currentPath: string;
  onNavigate: (path: NavTabPath) => void;
}

export function BottomNav({ currentPath, onNavigate }: BottomNavProps) {
  const openAddSheet = useUiStore((s) => s.openAddSheet);

  return (
    <nav className={styles.nav} aria-label="Основная навигация">
      <button
        type="button"
        className={clsx(styles.item, currentPath === '/overview' && styles.active)}
        onClick={() => onNavigate('/overview')}
      >
        <LayoutGrid size={20} strokeWidth={2} />
        <span>Обзор</span>
      </button>

      <button
        type="button"
        className={clsx(styles.item, currentPath === '/calendar' && styles.active)}
        onClick={() => onNavigate('/calendar')}
      >
        <Calendar size={20} strokeWidth={2} />
        <span>Календарь</span>
      </button>

      <div className={styles.centerSlot}>
        <motion.button
          type="button"
          className={styles.addBtn}
          aria-label="Добавить подписку"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.92 }}
          onClick={openAddSheet}
        >
          <Plus size={22} strokeWidth={2.4} />
        </motion.button>
      </div>

      <button
        type="button"
        className={clsx(styles.item, currentPath === '/cards' && styles.active)}
        onClick={() => onNavigate('/cards')}
      >
        <CreditCard size={20} strokeWidth={2} />
        <span>Карты</span>
      </button>

      <button
        type="button"
        className={clsx(styles.item, currentPath === '/profile' && styles.active)}
        onClick={() => onNavigate('/profile')}
      >
        <User size={20} strokeWidth={2} />
        <span>Профиль</span>
      </button>
    </nav>
  );
}
