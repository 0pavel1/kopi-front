import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { z } from 'zod';
import { Button, Input, SegmentedControl } from '@/shared/ui';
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

  const registerMut = useRegisterMutation();
  const loginMut = useLoginMutation();
  const tgMut = useTelegramAuthMutation();
  const demoMut = useDemoAuthMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = (values: AuthFormValues) => {
    if (mode === 'register') {
      registerMut.mutate({
        name: values.name?.trim() || 'Павел',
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
                <Input id="authName" placeholder="Павел" {...register('name')} />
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
          onClick={() => tgMut.mutate(undefined)}
        >
          <Send size={16} strokeWidth={2} />
          <span>{tgMut.isPending ? 'Подключение...' : 'Войти через Telegram'}</span>
        </Button>
      </div>

      <div className={styles.footer}>
        <Button variant="text" disabled={pending} onClick={() => demoMut.mutate()}>
          {demoMut.isPending ? 'Открываем демо...' : 'Открыть демо-кабинет без регистрации →'}
        </Button>
      </div>
    </>
  );
}
