import clsx from 'clsx';
import styles from './ui.module.css';

interface BadgeProps {
  variant?: 'amber' | 'green' | 'neutral';
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        styles.badge,
        variant === 'amber' && styles.badgeAmber,
        variant === 'green' && styles.badgeGreen,
        variant === 'neutral' && styles.badgeNeutral,
        className
      )}
    >
      {children}
    </span>
  );
}
