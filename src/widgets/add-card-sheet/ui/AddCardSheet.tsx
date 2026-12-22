import { useUiStore } from '@/shared/model';
import { BottomSheet } from '@/shared/ui';
import { CreateCardForm } from '@/features/card-manage';

export function AddCardSheet() {
  const open = useUiStore((s) => s.cardSheetOpen);
  const close = useUiStore((s) => s.closeCardSheet);

  return (
    <BottomSheet open={open} onClose={close} title="Новая карта или счет">
      <CreateCardForm onSuccess={close} />
    </BottomSheet>
  );
}
