import { useEffect, useId, useRef, useState } from 'react';
import clsx from 'clsx';
import { Check, ChevronDown, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { InlineNumText } from './InlineNumText';
import styles from './ui.module.css';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectDropdownProps<T extends string> {
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  variant?: 'field' | 'pill' | 'compact';
  align?: 'left' | 'right';
  ariaLabel?: string;
  formatNumbers?: boolean;
  loading?: boolean;
  className?: string;
}

export function SelectDropdown<T extends string>({
  value,
  options,
  onChange,
  variant = 'compact',
  align = 'left',
  ariaLabel,
  formatNumbers = true,
  loading = false,
  className,
}: SelectDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value) ?? options[0];

  const renderLabel = (label: string) =>
    formatNumbers ? <InlineNumText text={label} /> : label;

  return (
    <div ref={rootRef} className={clsx(styles.dropdownRoot, className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        disabled={loading}
        className={clsx(
          styles.dropdownTrigger,
          variant === 'field' && styles.dropdownTriggerField,
          variant === 'pill' && styles.dropdownTriggerPill,
          variant === 'compact' && styles.dropdownTriggerCompact,
          open && styles.dropdownTriggerOpen,
          loading && styles.dropdownTriggerLoading
        )}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.dropdownTriggerText}>
          {selected ? renderLabel(selected.label) : ''}
        </span>
        {loading ? (
          <span className={styles.dropdownChevron}>
            <Loader2 size={13} strokeWidth={2.2} className={styles.spinIcon} />
          </span>
        ) : (
          <motion.span
            className={styles.dropdownChevron}
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.16 }}
          >
            <ChevronDown size={14} strokeWidth={2} />
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            className={clsx(
              styles.dropdownMenu,
              align === 'right' ? styles.dropdownMenuRight : styles.dropdownMenuLeft,
              variant === 'field' && styles.dropdownMenuFull
            )}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    className={clsx(
                      styles.dropdownOption,
                      isSelected && styles.dropdownOptionActive
                    )}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    <span className={styles.dropdownOptionLabel}>{renderLabel(opt.label)}</span>
                    {isSelected && <Check size={14} strokeWidth={2.4} />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
