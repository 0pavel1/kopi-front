import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import styles from './ui.module.css';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: Array<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  variant?: 'card' | 'mini' | 'compact';
  loading?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  variant = 'mini',
  loading = false,
}: SegmentedControlProps<T>) {
  const isCard = variant === 'card';
  const isCompact = variant === 'compact';

  return (
    <LayoutGroup id={layoutId}>
      <div
        className={clsx(
          isCard && styles.segGroupCard,
          variant === 'mini' && styles.segGroupMini,
          isCompact && styles.segGroupCompact,
          loading && styles.segGroupLoading
        )}
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={loading}
              onClick={() => onChange(opt.value)}
              className={clsx(
                isCard && styles.segBtnCard,
                variant === 'mini' && styles.segBtnMini,
                isCompact && styles.segBtnCompact,
                active &&
                  (isCard
                    ? styles.segBtnCardActive
                    : isCompact
                      ? styles.segBtnCompactActive
                      : styles.segBtnMiniActive)
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                  className={isCard ? styles.segIndicatorCard : styles.segIndicatorMini}
                />
              )}
              <span className={styles.segLabel}>
                {opt.label}
                {active && loading && (
                  <Loader2 size={10} strokeWidth={2.4} className={styles.segInlineSpin} />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
