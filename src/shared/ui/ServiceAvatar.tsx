import clsx from 'clsx';
import styles from './ui.module.css';

interface ServiceAvatarProps {
  short: string;
  size?: 'sm' | 'md';
  tone?: 'light' | 'dark';
  className?: string;
}

export function ServiceAvatar({
  short,
  size = 'md',
  tone = 'light',
  className,
}: ServiceAvatarProps) {
  return (
    <div
      className={clsx(
        styles.serviceAvatar,
        size === 'sm' ? styles.avatarSm : styles.avatarMd,
        tone === 'dark' && styles.avatarDark,
        className
      )}
    >
      {short}
    </div>
  );
}
