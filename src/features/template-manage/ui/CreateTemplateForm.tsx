import { useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { motion } from 'motion/react';
import { z } from 'zod';
import type { BillingCycle, CurrencyCode } from '@/shared/api';
import { CURRENCY_CATALOG, CURRENCY_SYMBOLS, getShortCode } from '@/shared/lib';
import { Button, Collapsible, SelectDropdown, Textarea, Input } from '@/shared/ui';
import { useCreateTemplateMutation } from '../api/templateMutations';
import styles from './CreateTemplateForm.module.css';

const createTemplateSchema = z.object({
  name: z.string().trim().min(1, 'Укажите название сервиса'),
  price: z.string().min(1, 'Укажите стоимость'),
  currency: z.custom<CurrencyCode>(),
  cycle: z.enum(['month', 'year', 'week']),
  cancelUrl: z.string(),
  guide: z.string(),
});

type CreateTemplateValues = z.infer<typeof createTemplateSchema>;

interface CreateTemplateFormProps {
  onSuccess: () => void;
}

export function CreateTemplateForm({ onSuccess }: CreateTemplateFormProps) {
  const [showCurrencySearch, setShowCurrencySearch] = useState(false);
  const [currencyQuery, setCurrencyQuery] = useState('');
  const createTemplate = useCreateTemplateMutation();

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTemplateValues>({
    resolver: zodResolver(createTemplateSchema),
    defaultValues: {
      name: '',
      price: '',
      currency: 'RUB',
      cycle: 'month',
      cancelUrl: '',
      guide: '',
    },
  });

  const watchedCurrency = useWatch({ control, name: 'currency' });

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

  const onSubmit = async (values: CreateTemplateValues) => {
    const cleanName = values.name.trim();
    await createTemplate.mutateAsync({
      name: cleanName,
      short: getShortCode(cleanName),
      color: '#18181B',
      price: parseFloat(values.price) || 0,
      currency: values.currency,
      cycle: values.cycle as BillingCycle,
      cancelUrl: values.cancelUrl.trim(),
      guide: values.guide.trim(),
    });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.hero}>
        <input
          type="text"
          className={styles.nameInput}
          placeholder="Название сервиса (например, Netflix)..."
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
            <button
              type="button"
              className={styles.currBtn}
              title="Все валюты"
              onClick={() => setShowCurrencySearch((v) => !v)}
            >
              ⋯
            </button>
          </div>
        </div>
        {errors.price?.message && (
          <div className={styles.heroError} style={{ marginTop: 6, marginBottom: 0 }}>
            {errors.price.message}
          </div>
        )}

        <Collapsible open={showCurrencySearch}>
          <div className={styles.currencyPickerSlot}>
            <div className={styles.currencyPickerBox}>
              <input
                type="text"
                className={styles.currencySearchInput}
                placeholder="Поиск валюты (TRY, KZT, USDT...)"
                value={currencyQuery}
                onChange={(e) => setCurrencyQuery(e.target.value)}
              />
              <div className={styles.currencySearchList}>
                {filteredCurrencies.map((c) => (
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
                    {c.symbol} {c.code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Collapsible>
      </div>

      <div className={styles.group}>
        <div className={styles.sectionTitle}>Период списания</div>
        <Controller
          control={control}
          name="cycle"
          render={({ field }) => (
            <SelectDropdown<BillingCycle>
              ariaLabel="Период списания шаблона"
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

      <div className={styles.group}>
        <Input
          type="url"
          placeholder="Ссылка на страницу отмены (https://...)"
          {...register('cancelUrl')}
        />
      </div>

      <div className={styles.group}>
        <Textarea
          placeholder="Как отменить подписку (памятка, сохранится в шаблоне)"
          {...register('guide')}
        />
      </div>

      <Button
        type="submit"
        variant="accent"
        fullWidth
        disabled={createTemplate.isPending}
        style={{ marginTop: 4 }}
      >
        {createTemplate.isPending ? 'Сохранение...' : 'Сохранить шаблон'}
      </Button>
    </form>
  );
}
