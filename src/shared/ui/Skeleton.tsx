import clsx from 'clsx';
import styles from './ui.module.css';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  tone?: 'light' | 'dark';
  className?: string;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius = 8,
  tone = 'light',
  className,
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        styles.skeleton,
        tone === 'dark' ? styles.skeletonDark : styles.skeletonLight,
        className
      )}
      style={{
        width,
        height,
        borderRadius: radius,
      }}
    />
  );
}
