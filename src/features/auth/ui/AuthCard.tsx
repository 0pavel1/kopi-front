import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { z } from 'zod';
import { env } from '@/shared/config';
import { Button, Collapsible, Input, SegmentedControl } from '@/shared/ui';
import {
  useDemoAuthMutation,
  useLoginMutation,
  useRegisterMutation,
  useTelegramAuthMutation,
} from '../api/authMutations';
import styles from './AuthCard.module.css';

const authSchema = z.object({
  name: z.string().optional(),
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Минимум 6 символов'),
});

type AuthFormValues = z.infer<typeof authSchema>;

export function AuthCard() {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [showTgCode, setShowTgCode] = useState(false);
  const [tgCode, setTgCode] = useState('');

  const registerMut = useRegisterMutation();
  const loginMut = useLoginMutation();
  const tgMut = useTelegramAuthMutation();
  const demoMut = useDemoAuthMutation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = (values: AuthFormValues) => {
    if (mode === 'register') {
      const cleanName = values.name?.trim() || '';
      if (!cleanName) {
        setError('name', { message: 'Укажите имя' });
        return;
      }
      registerMut.mutate({
        name: cleanName,
        email: values.email.trim(),
        password: values.password,
      });
    } else {
      loginMut.mutate({
        email: values.email.trim(),
        password: values.password,
      });
    }
  };

  const pending =
    registerMut.isPending || loginMut.isPending || tgMut.isPending || demoMut.isPending;

  return (
    <>
      <div className={styles.card}>
        <div className={styles.tabsWrap}>
          <SegmentedControl
            layoutId="auth-mode-tabs"
            variant="card"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'register', label: 'Регистрация' },
              { value: 'login', label: 'Вход' },
            ]}
          />
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence initial={false}>
            {mode === 'register' && (
              <motion.div
                key="auth-name-field"
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 12 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.18 }}
                style={{ overflow: 'hidden' }}
              >
                <label htmlFor="authName" className={styles.label}>
                  Имя
                </label>
                <Input
                  id="authName"
                  placeholder="Ваше имя"
                  error={errors.name?.message}
                  {...register('name')}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className={styles.group}>
            <label htmlFor="authEmail" className={styles.label}>
              Email
            </label>
            <Input
              id="authEmail"
              type="email"
              placeholder="name@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <div className={styles.group}>
            <label htmlFor="authPassword" className={styles.label}>
              Пароль
            </label>
            <Input
              id="authPassword"
              type="password"
              placeholder="Минимум 6 символов"
              error={errors.password?.message}
              {...register('password')}
            />
          </div>

          <Button type="submit" variant="accent" fullWidth disabled={pending}>
            {registerMut.isPending || loginMut.isPending
              ? 'Вход...'
              : mode === 'register'
                ? 'Создать аккаунт'
                : 'Войти'}
          </Button>
        </form>

        <div className={styles.divider}>
          <span>или</span>
        </div>

        <Button
          variant="telegram"
          fullWidth
          disabled={pending}
          onClick={() => setShowTgCode((v) => !v)}
        >
          <Send size={16} strokeWidth={2} />
          <span>{showTgCode ? 'Скрыть вход через Telegram' : 'Войти через Telegram'}</span>
        </Button>

        <Collapsible open={showTgCode}>
          <div className={styles.tgPanelSlot}>
            <div className={styles.tgPanel}>
              <p className={styles.tgHint}>
                Откройте бота и отправьте команду <strong>/login</strong> (или нажмите Start по
                ссылке ниже), затем вставьте одноразовый код:
              </p>
              <a
                href={`https://t.me/${env.TG_BOT_USERNAME}?start=login`}
                target="_blank"
                rel="noreferrer"
                className={styles.tgBotLink}
              >
                <Send size={14} strokeWidth={2} />
                <span>Открыть @{env.TG_BOT_USERNAME}</span>
              </a>
              <div className={styles.tgCodeRow}>
                <Input
                  placeholder="Код из Telegram"
                  value={tgCode}
                  onChange={(e) => setTgCode(e.target.value.trim())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && tgCode.trim()) {
                      e.preventDefault();
                      tgMut.mutate({ code: tgCode.trim() });
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="accent"
                  disabled={pending || !tgCode.trim()}
                  onClick={() => tgMut.mutate({ code: tgCode.trim() })}
                >
                  {tgMut.isPending ? '...' : 'Войти'}
                </Button>
              </div>
            </div>
          </div>
        </Collapsible>
      </div>

      <div className={styles.footer}>
        <Button variant="text" disabled={pending} onClick={() => demoMut.mutate()}>
          {demoMut.isPending ? 'Открываем демо...' : 'Открыть демо-кабинет без регистрации →'}
        </Button>
      </div>
    </>
  );
}
