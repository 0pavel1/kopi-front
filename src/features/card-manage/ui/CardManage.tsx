import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { z } from 'zod';
import { Button, Input } from '@/shared/ui';
import { useCreateCardMutation, useDeleteCardMutation } from '../api/cardMutations';
import styles from './CardManage.module.css';

const createCardSchema = z.object({
  name: z.string().trim().min(1, 'Введите название карты или счета'),
  last4: z
    .string()
    .trim()
    .regex(/^$|^\d{4}$/, 'Укажите ровно 4 цифры или оставьте пустым'),
});

type CreateCardValues = z.infer<typeof createCardSchema>;

export function CreateCardForm({ onSuccess }: { onSuccess: () => void }) {
  const createCard = useCreateCardMutation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateCardValues>({
    resolver: zodResolver(createCardSchema),
    defaultValues: { name: '', last4: '' },
  });

  const onSubmit = async (values: CreateCardValues) => {
    await createCard.mutateAsync({
      name: values.name.trim(),
      last4: values.last4.trim() || undefined,
    });
    reset();
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.group}>
        <label htmlFor="cardNameInput" className={styles.label}>
          Название
        </label>
        <Input
          id="cardNameInput"
          placeholder="Например: Сбер МИР или Виртуалка USD"
          error={errors.name?.message}
          {...register('name')}
        />
      </div>

      <div className={styles.group}>
        <label htmlFor="cardLast4Input" className={styles.label}>
          Последние 4 цифры (необязательно)
        </label>
        <Input
          id="cardLast4Input"
          maxLength={4}
          placeholder="4821"
          error={errors.last4?.message}
          {...register('last4')}
        />
      </div>

      <Button
        type="submit"
        variant="accent"
        fullWidth
        disabled={createCard.isPending}
        style={{ marginTop: 12 }}
      >
        {createCard.isPending ? 'Добавление...' : 'Добавить карту'}
      </Button>
    </form>
  );
}

export function DeleteCardButton({
  cardId,
  cardName,
  onDeleted,
}: {
  cardId: string;
  cardName: string;
  onDeleted?: (cardId: string) => void;
}) {
  const deleteCard = useDeleteCardMutation(onDeleted);

  return (
    <motion.button
      type="button"
      className={styles.deleteBtn}
      title="Удалить карту"
      whileTap={{ scale: 0.9 }}
      disabled={deleteCard.isPending}
      onClick={() => deleteCard.mutate({ cardId, cardName })}
    >
      <Trash2 size={16} strokeWidth={2} />
    </motion.button>
  );
}
