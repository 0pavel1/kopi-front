import { AnimatePresence, motion } from 'motion/react';

interface CollapsibleProps {
  open: boolean;
  children: React.ReactNode;
}

/**
 * Анимирует раскрытие и схлопывание ровно до 0px по высоте (без padding/margin на внешнем слое),
 * чтобы содержимое не схлопывалось в прямоугольник с рывком перед размонтированием.
 */
export function Collapsible({ open, children }: CollapsibleProps) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{ overflow: 'hidden' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
