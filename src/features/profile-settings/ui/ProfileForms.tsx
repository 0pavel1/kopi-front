import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input } from '@/shared/ui';
import { useChangePasswordMutation, useUpdateProfileMutation } from '../api/profileMutations';
import styles from './ProfileForms.module.css';

const nameSchema = z.object({
  name: z.string().trim().min(1, 'Введите имя'),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Введите текущий пароль'),
    newPassword: z.string().min(6, 'Минимум 6 символов'),
    repeatPassword: z.string().min(6, 'Повторите пароль'),
  })
  .refine((v) => v.newPassword === v.repeatPassword, {
    path: ['repeatPassword'],
    message: 'Пароли не совпадают',
  });

export function EditProfileNameForm({
  currentName,
  onDone,
}: {
  currentName: string;
  onDone: () => void;
}) {
  const updateProfile = useUpdateProfileMutation('Имя профиля обновлено');
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: currentName },
  });

  const onSubmit = async (vals: z.infer<typeof nameSchema>) => {
    await updateProfile.mutateAsync({ name: vals.name });
    onDone();
  };

  return (
    <form className={styles.inlineForm} onSubmit={handleSubmit(onSubmit)}>
      <Input placeholder="Ваше имя" error={errors.name?.message} {...register('name')} />
      <div className={styles.actions}>
        <Button
          type="submit"
          variant="accent"
          disabled={updateProfile.isPending}
          style={{ flex: 1, padding: 9 }}
        >
          {updateProfile.isPending ? 'Сохранение...' : 'Сохранить'}
        </Button>
        <Button variant="secondary" style={{ padding: '9px 14px' }} onClick={onDone}>
          Отмена
        </Button>
      </div>
    </form>
  );
}

export function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const changePassword = useChangePasswordMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', repeatPassword: '' },
  });

  const onSubmit = async (vals: z.infer<typeof passwordSchema>) => {
    await changePassword.mutateAsync({
      currentPassword: vals.currentPassword,
      newPassword: vals.newPassword,
    });
    onDone();
  };

  return (
    <form className={styles.inlineForm} onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.stack}>
        <Input
          type="password"
          placeholder="Текущий пароль"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <Input
          type="password"
          placeholder="Новый пароль (от 6 символов)"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <Input
          type="password"
          placeholder="Повторите новый пароль"
          error={errors.repeatPassword?.message}
          {...register('repeatPassword')}
        />
      </div>
      <div className={styles.actions}>
        <Button
          type="submit"
          variant="accent"
          disabled={changePassword.isPending}
          style={{ flex: 1, padding: 9 }}
        >
          {changePassword.isPending ? 'Обновление...' : 'Обновить пароль'}
        </Button>
        <Button variant="secondary" style={{ padding: '9px 14px' }} onClick={onDone}>
          Отмена
        </Button>
      </div>
    </form>
  );
}
