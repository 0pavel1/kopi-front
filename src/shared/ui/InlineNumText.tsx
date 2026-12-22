import { Fragment } from 'react';

interface InlineNumTextProps {
  text: string;
  /** 'shrink' = -2px (числа в обычном тексте), 'same' = тот же размер (даты/цены) */
  mode?: 'shrink' | 'same' | 'semibold';
}

export function InlineNumText({ text, mode = 'shrink' }: InlineNumTextProps) {
  const parts = String(text).split(/(\d+)/g);
  const cls =
    mode === 'shrink' ? 'num-inline' : mode === 'semibold' ? 'num-inline-semib' : 'num-inline-same';

  return (
    <>
      {parts.map((part, idx) =>
        /^\d+$/.test(part) ? (
          <span key={idx} className={cls}>
            {part}
          </span>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        )
      )}
    </>
  );
}

interface CardLabelTextProps {
  name: string;
  last4?: string;
  fallback?: string;
}

export function CardLabelText({ name, last4, fallback = 'Карта не указана' }: CardLabelTextProps) {
  if (!name) return <>{fallback}</>;
  if (!last4) return <>{name}</>;
  return (
    <>
      {name} · <span className="num-card4">{last4}</span>
    </>
  );
}
