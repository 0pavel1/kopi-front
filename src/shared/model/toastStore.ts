import { create } from 'zustand';

interface ToastState {
  message: string | null;
  id: number;
  showToast: (message: string) => void;
  hideToast: () => void;
}

let timer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  id: 0,
  showToast: (message) => {
    if (timer) clearTimeout(timer);
    set((s) => ({ message, id: s.id + 1 }));
    timer = setTimeout(() => {
      set({ message: null });
    }, 2400);
  },
  hideToast: () => {
    if (timer) clearTimeout(timer);
    set({ message: null });
  },
}));
