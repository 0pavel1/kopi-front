import { AnimatePresence, motion } from 'motion/react';
import { useToastStore } from '@/shared/model';
import styles from './ui.module.css';

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className={styles.emptyState}>{children}</div>;
}

export function SectionHeader({
  title,
  action,
  style,
}: {
  title: string;
  action?: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div className={styles.sectionHeader} style={style}>
      <span className={styles.sectionTitle}>{title}</span>
      {action}
    </div>
  );
}

export function ToastHost() {
  const message = useToastStore((s) => s.message);
  const id = useToastStore((s) => s.id);

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={id}
          className={styles.toast}
          initial={{ opacity: 0, y: 14, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 10, x: '-50%' }}
          transition={{ duration: 0.2 }}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
