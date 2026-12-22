import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { ChevronLeft, X } from 'lucide-react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { Button } from './Button';
import styles from './ui.module.css';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  tall?: boolean;
  children: React.ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  showBack = false,
  onBack,
  tall = false,
  children,
}: BottomSheetProps) {
  const dragControls = useDragControls();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 720px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 720px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      onClose();
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={styles.backdropWrap}>
          <motion.div
            className={styles.backdropScrim}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />

          <motion.div
            className={clsx(styles.sheet, tall && styles.sheetTall)}
            initial={isDesktop ? { opacity: 0, scale: 0.96, y: 10 } : { y: '100%' }}
            animate={isDesktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={isDesktop ? { opacity: 0, scale: 0.96, y: 10 } : { y: '100%' }}
            transition={
              isDesktop
                ? { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
                : { type: 'spring', damping: 32, stiffness: 380 }
            }
            drag={isDesktop ? false : 'y'}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
          >
            <div
              className={styles.sheetHeader}
              onPointerDown={(e) => {
                if (!isDesktop) dragControls.start(e);
              }}
            >
              <div className={styles.sheetHandleArea}>
                <div className={styles.sheetHandle} />
              </div>

              {(title || isDesktop) && (
                <div className={styles.sheetTopBar}>
                  {showBack ? (
                    <Button
                      variant="icon"
                      aria-label="Назад"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={onBack}
                    >
                      <ChevronLeft size={18} strokeWidth={2} />
                    </Button>
                  ) : (
                    <span className={styles.sheetTopSpacer} aria-hidden="true" />
                  )}

                  {title ? (
                    <h3 className={styles.sheetTitle}>{title}</h3>
                  ) : (
                    <span aria-hidden="true" />
                  )}

                  <Button
                    variant="icon"
                    aria-label="Закрыть"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={onClose}
                  >
                    <X size={18} strokeWidth={2} />
                  </Button>
                </div>
              )}
            </div>

            <div className={styles.sheetBody}>{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
