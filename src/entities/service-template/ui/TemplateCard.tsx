import { Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { ServiceTemplateDto } from '@/shared/api';
import { formatMoney } from '@/shared/lib';
import { InlineNumText, ServiceAvatar } from '@/shared/ui';
import styles from './TemplateCard.module.css';

interface TemplateCardProps {
  template: ServiceTemplateDto;
  onSelect: (template: ServiceTemplateDto) => void;
  onDelete?: (template: ServiceTemplateDto) => void;
  isDeleting?: boolean;
}

export function TemplateCard({ template, onSelect, onDelete, isDeleting }: TemplateCardProps) {
  const cycleSuffix =
    template.cycle === 'year' ? '/год' : template.cycle === 'week' ? '/нед' : '/мес';

  return (
    <motion.div className={styles.cardWrap} whileTap={{ scale: 0.98 }}>
      <button
        type="button"
        className={styles.cardBtn}
        onClick={() => onSelect(template)}
      >
        <ServiceAvatar short={template.short} size="sm" />
        <div className={styles.info}>
          <div className={styles.name}>
            <InlineNumText text={template.name} />
          </div>
          <div className={styles.price}>
            {formatMoney(template.price, template.currency)}
            {cycleSuffix}
          </div>
        </div>
      </button>

      {onDelete && (
        <button
          type="button"
          className={styles.deleteBtn}
          aria-label={`Удалить шаблон ${template.name}`}
          title="Удалить шаблон"
          disabled={isDeleting}
          onClick={() => onDelete(template)}
        >
          <Trash2 size={14} strokeWidth={2} />
        </button>
      )}
    </motion.div>
  );
}
