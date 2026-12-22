import clsx from 'clsx';
import { motion, type HTMLMotionProps } from 'motion/react';
import styles from './ui.module.css';

export type ButtonVariant = 'accent' | 'secondary' | 'telegram' | 'text' | 'icon';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = 'accent',
  fullWidth = false,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.1 }}
      className={clsx(
        variant !== 'text' && styles.btn,
        variant === 'accent' && styles.accent,
        variant === 'secondary' && styles.secondary,
        variant === 'telegram' && styles.telegram,
        variant === 'text' && styles.textBtn,
        variant === 'icon' && clsx(styles.btn, styles.iconBtn),
        fullWidth && styles.full,
        className
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
