import { useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { z } from 'zod';
import type {
  BillingCycle,
  CardSummaryDto,
  CreateServiceTemplateDto,
  CurrencyCode,
  PromoHistoryEntryDto,
  ServiceTemplateDto,
} from '@/shared/api';
import { CURRENCY_CATALOG, CURRENCY_SYMBOLS, addDaysToDateStr, daysUntil, formatMoney, getShortCode } from '@/shared/lib';
import { Button, Collapsible, DateInput, Input, SelectDropdown, Textarea } from '@/shared/ui';
import { getUsedPromoCardIds } from '@/entities/promo-history';
import { useCreateSubscriptionMutation } from '../api/createSubscriptionMutation';
import styles from './CreateSubscriptionForm.module.css';

const TRIAL_DAY_PRESETS = [7, 14, 30, 45, 60] as const;

const createSubSchema = z.object({
  name: z.string().trim().min(1, 'Укажите название сервиса'),
  price: z.string().min(1, 'Укажите стоимость'),
  currency: z.custom<CurrencyCode>(),
  cycle: z.enum(['month', 'year', 'week']),
  nextDate: z.string().min(1, 'Выберите дату'),
  cardId: z.string(),
  isTrial: z.boolean(),
  trialDurationDays: z.number().min(1).max(365),
  isShared: z.boolean(),
  participantsCount: z.number().min(2).max(10),
  cancelUrl: z.string(),
  guide: z.string(),
});

type CreateSubValues = z.infer<typeof createSubSchema>;

interface CreateSubscriptionFormProps {
  template: ServiceTemplateDto | null;
  isCustom: boolean;
  cards: CardSummaryDto[];
  promoHistory: PromoHistoryEntryDto[];
  onSaveTemplate?: (dto: CreateServiceTemplateDto) => Promise<unknown>;
  onSuccess: () => void;
}

export function CreateSubscriptionForm({
  template,
  isCustom,
  cards,
  promoHistory,
  onSaveTemplate,
  onSuccess,
}: CreateSubscriptionFormProps) {
  const [showCurrencySearch, setShowCurrencySearch] = useState(false);
  const [currencyQuery, setCurrencyQuery] = useState('');
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [participantNames, setParticipantNames] = useState<string[]>([]);

  const createMutation = useCreateSubscriptionMutation();

  const initialName = isCustom ? '' : template?.name || '';
  const initialCardId = useMemo(() => {
    const used = getUsedPromoCardIds(promoHistory, initialName);
    const free = cards.find((c) => !used.has(c.id)) || cards[0];
    return free?.id || '';
  }, [cards, promoHistory, initialName]);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateSubValues>({
    resolver: zodResolver(createSubSchema),
    defaultValues: {
      name: initialName,
      price: !isCustom && template?.price !== undefined ? String(template.price) : '',
      currency: (!isCustom && template?.currency) || 'RUB',
      cycle: (!isCustom && template?.cycle) || 'month',
      nextDate: '2026-11-19',
      cardId: initialCardId,
      isTrial: false,
      trialDurationDays: 7,
      isShared: false,
      participantsCount: 4,
      cancelUrl: (!isCustom && template?.cancelUrl) || '',
      guide: (!isCustom && template?.guide) || '',
    },
  });

  const watchedName = useWatch({ control, name: 'name' });
  const watchedPrice = useWatch({ control, name: 'price' });
  const watchedCurrency = useWatch({ control, name: 'currency' });
  const watchedCardId = useWatch({ control, name: 'cardId' });
  const watchedNextDate = useWatch({ control, name: 'nextDate' });
  const watchedIsTrial = useWatch({ control, name: 'isTrial' });
  const watchedTrialDays = useWatch({ control, name: 'trialDurationDays' });
  const watchedIsShared = useWatch({ control, name: 'isShared' });
  const watchedParticipants = useWatch({ control, name: 'participantsCount' });

  const applyTrialDays = (days: number) => {
    const safeDays = Math.max(1, Math.min(365, Math.round(days) || 1));
    setValue('trialDurationDays', safeDays);
    setValue('nextDate', addDaysToDateStr(safeDays));
  };

  const usedCardIds = useMemo(
    () => getUsedPromoCardIds(promoHistory, watchedName),
    [promoHistory, watchedName]
  );

  const quickCurrencies: CurrencyCode[] = useMemo(() => {
    const base: CurrencyCode[] = ['RUB', 'USD', 'EUR'];
    if (!base.includes(watchedCurrency)) base.push(watchedCurrency);
    return base;
  }, [watchedCurrency]);

  const filteredCurrencies = useMemo(() => {
    const q = currencyQuery.trim().toLowerCase();
    if (!q) return CURRENCY_CATALOG;
    return CURRENCY_CATALOG.filter(
      (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
    );
  }, [currencyQuery]);

  const shareText = watchedPrice
    ? formatMoney(
        (parseFloat(watchedPrice) || 0) / Math.max(2, watchedParticipants || 2),
        watchedCurrency
      )
    : '—';

  const onSubmit = async (values: CreateSubValues) => {
    const cleanName = values.name.trim();
    const shortCode = isCustom ? getShortCode(cleanName) : template?.short || getShortCode(cleanName);
    const parsedPrice = parseFloat(values.price) || 0;

    await createMutation.mutateAsync({
      name: cleanName,
      short: shortCode,
      color: '#18181B',
      price: parsedPrice,
      currency: values.currency,
      cycle: values.cycle as BillingCycle,
      nextDate: values.nextDate,
      isTrial: values.isTrial,
      trialDurationDays: values.isTrial ? values.trialDurationDays : null,
      cardId: values.cardId || null,
      cancelUrl: values.cancelUrl.trim() || '#',
      guide: values.guide.trim(),
      isShared: values.isShared,
      participantsCount: values.participantsCount,
      participantNames: values.isShared
        ? Array.from({ length: Math.max(1, values.participantsCount - 1) }, (_, idx) =>
            (participantNames[idx] || '').trim()
          )
        : undefined,
    });

    if (isCustom && saveAsTemplate && onSaveTemplate) {
      await onSaveTemplate({
        name: cleanName,
        short: shortCode,
        color: '#18181B',
        price: parsedPrice,
        currency: values.currency,
        cycle: values.cycle as BillingCycle,
        cancelUrl: values.cancelUrl.trim(),
        guide: values.guide.trim(),
      });
    }

    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.hero}>
        <input
          type="text"
          className={styles.nameInput}
          placeholder="Название сервиса..."
          {...register('name')}
        />
        {errors.name?.message && <div className={styles.heroError}>{errors.name.message}</div>}

        <div className={styles.priceRow}>
          <input
            type="number"
            step="0.01"
            min="0"
            className={styles.priceInput}
            placeholder="0"
            {...register('price')}
          />

          <div className={styles.currPills}>
            {quickCurrencies.map((code) => (
              <motion.button
                key={code}
                type="button"
                whileTap={{ scale: 0.9 }}
                className={clsx(styles.currBtn, watchedCurrency === code && styles.currBtnActive)}
                onClick={() => setValue('currency', code)}
              >
                {CURRENCY_SYMBOLS[code]}
              </motion.button>
            ))}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              title="Найти другую валюту"
              className={clsx(styles.currBtn, showCurrencySearch && styles.currBtnActive)}
              onClick={() => setShowCurrencySearch((v) => !v)}
            >
              +
            </motion.button>
          </div>
        </div>

        <Collapsible open={showCurrencySearch}>
          <div className={styles.currencyPickerSlot}>
            <div className={styles.currencyPickerBox}>
              <input
                type="text"
                className={styles.currencySearchInput}
                placeholder="Поиск валюты (тенге, лира, GBP, USDT...)"
                value={currencyQuery}
                onChange={(e) => setCurrencyQuery(e.target.value)}
              />
              <div className={styles.currencySearchList}>
                {filteredCurrencies.length > 0 ? (
                  filteredCurrencies.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      className={styles.currencyChipDark}
                      onClick={() => {
                        setValue('currency', c.code);
                        setShowCurrencySearch(false);
                        setCurrencyQuery('');
                      }}
                    >
                      {c.symbol !== c.code ? `${c.symbol} ${c.code}` : c.code}
                      {currencyQuery.trim() ? ` · ${c.name}` : ''}
                    </button>
                  ))
                ) : (
                  <span style={{ fontSize: 12, color: '#a1a1aa' }}>Ничего не найдено</span>
                )}
              </div>
            </div>
          </div>
        </Collapsible>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>1 · Когда и откуда</div>
        <div className={styles.row2}>
          <DateInput
            value={watchedNextDate}
            onChange={(e) => {
              const nextVal = e.target.value;
              setValue('nextDate', nextVal, { shouldValidate: true });
              if (nextVal) {
                const diff = daysUntil(nextVal);
                if (diff > 0) setValue('trialDurationDays', diff);
              }
            }}
          />
          <Controller
            control={control}
            name="cycle"
            render={({ field }) => (
              <SelectDropdown<BillingCycle>
                variant="field"
                ariaLabel="Период списания"
                value={field.value}
                onChange={field.onChange}
                options={[
                  { value: 'month', label: 'Раз в месяц' },
                  { value: 'year', label: 'Раз в год' },
                  { value: 'week', label: 'Раз в неделю' },
                ]}
              />
            )}
          />
        </div>

        <div className={styles.pillGroup}>
          {cards.map((card) => {
            const isUsed = usedCardIds.has(card.id);
            const active = watchedCardId === card.id;
            return (
              <motion.button
                key={card.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                className={clsx(
                  styles.pillOption,
                  active && styles.pillActive,
                  isUsed && styles.pillUsedPromo
                )}
                onClick={() => setValue('cardId', card.id)}
              >
                {card.name}
                {isUsed && <span className={styles.pillUsedTag}>была</span>}
              </motion.button>
            );
          })}
        </div>

        <Collapsible open={Boolean(watchedName.trim() && watchedCardId && usedCardIds.has(watchedCardId))}>
          <div className={styles.promoHintSlot}>
            <div className={styles.promoHint}>
              На эту карту уже был триал или промокод «{watchedName.trim()}»
            </div>
          </div>
        </Collapsible>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>2 · Контроль и отмена</div>
        <div className={styles.toggles}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className={clsx(styles.togglePill, watchedIsTrial && styles.togglePillActive)}
            onClick={() => {
              const nextTrial = !watchedIsTrial;
              setValue('isTrial', nextTrial);
              if (nextTrial && watchedNextDate) {
                const diff = daysUntil(watchedNextDate);
                setValue('trialDurationDays', diff > 0 ? diff : 7);
              }
            }}
          >
            <span>Триал / Промо</span>
            <span className={styles.toggleRing}>
              {watchedIsTrial && <Check size={12} strokeWidth={2.6} />}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className={clsx(styles.togglePill, watchedIsShared && styles.togglePillActive)}
            onClick={() => setValue('isShared', !watchedIsShared)}
          >
            <span>Делим</span>
            <span className={styles.toggleRing}>
              {watchedIsShared && <Check size={12} strokeWidth={2.6} />}
            </span>
          </motion.button>
        </div>

        <Collapsible open={watchedIsTrial}>
          <div className={styles.expandSlot}>
            <div className={styles.trialConfig}>
              <div className={styles.trialHeader}>
                <span>Срок триала</span>
                <span className={styles.trialDatePreview}>
                  Окончание:{' '}
                  <span className="num-inline-same">
                    {watchedNextDate ? watchedNextDate.split('-').reverse().join('.') : '—'}
                  </span>
                </span>
              </div>
              <div className={styles.trialPresets}>
                {TRIAL_DAY_PRESETS.map((days) => (
                  <button
                    key={days}
                    type="button"
                    className={clsx(
                      styles.pillOption,
                      watchedTrialDays === days && styles.pillActive
                    )}
                    onClick={() => applyTrialDays(days)}
                  >
                    <span className="num-inline">{days}</span> дн
                  </button>
                ))}
              </div>
              <div className={styles.sharedRow}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Свой срок (дней):
                </span>
                <Input
                  type="number"
                  min={1}
                  max={365}
                  value={watchedTrialDays}
                  onChange={(e) => applyTrialDays(parseInt(e.target.value, 10) || 1)}
                />
              </div>
            </div>
          </div>
        </Collapsible>

        <Collapsible open={watchedIsShared}>
          <div className={styles.expandSlot}>
            <div className={styles.sharedConfig}>
              <div className={styles.sharedRow}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Участников:</span>
                <Input
                  type="number"
                  min={2}
                  max={10}
                  value={watchedParticipants}
                  onChange={(e) =>
                    setValue(
                      'participantsCount',
                      Math.max(2, Math.min(10, parseInt(e.target.value, 10) || 2))
                    )
                  }
                />
              </div>
              <div className={styles.participantNamesList}>
                {Array.from({ length: Math.max(1, watchedParticipants - 1) }, (_, idx) => (
                  <Input
                    key={idx}
                    placeholder={`Участник ${idx + 1}`}
                    value={participantNames[idx] ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setParticipantNames((prev) => {
                        const next = [...prev];
                        next[idx] = val;
                        return next;
                      });
                    }}
                  />
                ))}
              </div>
              <div className={styles.sharePreview}>Твоя доля: {shareText}</div>
            </div>
          </div>
        </Collapsible>

        <div className={styles.group}>
          <Input
            type="url"
            placeholder="Ссылка на страницу отмены (https://...)"
            {...register('cancelUrl')}
          />
        </div>
        <div>
          <Textarea
            placeholder="Как отменить подписку (памятка для себя, например: Настройки → Подписки → Отключить)"
            {...register('guide')}
          />
        </div>

        {isCustom && onSaveTemplate && (
          <button
            type="button"
            className={clsx(styles.saveTemplateRow, saveAsTemplate && styles.saveTemplateRowActive)}
            onClick={() => setSaveAsTemplate((v) => !v)}
          >
            <span className={styles.saveTemplateText}>
              <strong>Сохранить в мои шаблоны</strong>
              <span className={styles.saveTemplateSub}>
                Чтобы быстро восстановить подписку позже
              </span>
            </span>
            <span className={styles.toggleRing}>
              {saveAsTemplate && <Check size={12} strokeWidth={2.6} />}
            </span>
          </button>
        )}
      </div>

      <Button
        type="submit"
        variant="accent"
        fullWidth
        disabled={createMutation.isPending}
        style={{ marginTop: 8 }}
      >
        {createMutation.isPending ? 'Сохранение...' : 'Сохранить подписку'}
      </Button>
    </form>
  );
}
