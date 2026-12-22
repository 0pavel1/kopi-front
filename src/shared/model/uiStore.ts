import { create } from 'zustand';
import type { ServiceTemplateDto } from '@/shared/api';

export type NavTabPath = '/overview' | '/calendar' | '/cards' | '/profile';

export interface DetailSessionState {
  subId: string;
  initialCardId: string | null;
  selectedCardForAction: string | null;
}

export interface AddSheetState {
  open: boolean;
  step: 1 | 2 | 'template';
  template: ServiceTemplateDto | null;
  isCustom: boolean;
}

interface UiState {
  detailSession: DetailSessionState | null;
  addSheet: AddSheetState;
  cardSheetOpen: boolean;

  openDetail: (subId: string, initialCardId: string | null) => void;
  selectDetailCard: (cardId: string | null) => void;
  closeDetail: () => void;

  openAddSheet: () => void;
  selectAddTemplate: (template: ServiceTemplateDto) => void;
  openAddCustom: () => void;
  openAddTemplateForm: () => void;
  backToAddStep1: () => void;
  closeAddSheet: () => void;

  openCardSheet: () => void;
  closeCardSheet: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  detailSession: null,
  addSheet: {
    open: false,
    step: 1,
    template: null,
    isCustom: false,
  },
  cardSheetOpen: false,

  openDetail: (subId, initialCardId) =>
    set({
      detailSession: {
        subId,
        initialCardId,
        selectedCardForAction: null,
      },
    }),
  selectDetailCard: (cardId) =>
    set((state) => {
      if (!state.detailSession) return state;
      return {
        detailSession: {
          ...state.detailSession,
          selectedCardForAction:
            state.detailSession.selectedCardForAction === cardId ? null : cardId,
        },
      };
    }),
  closeDetail: () => set({ detailSession: null }),

  openAddSheet: () =>
    set({
      addSheet: { open: true, step: 1, template: null, isCustom: false },
    }),
  selectAddTemplate: (template) =>
    set({
      addSheet: { open: true, step: 2, template, isCustom: false },
    }),
  openAddCustom: () =>
    set({
      addSheet: { open: true, step: 2, template: null, isCustom: true },
    }),
  openAddTemplateForm: () =>
    set({
      addSheet: { open: true, step: 'template', template: null, isCustom: false },
    }),
  backToAddStep1: () =>
    set((state) => ({
      addSheet: { ...state.addSheet, step: 1 },
    })),
  closeAddSheet: () =>
    set({
      addSheet: { open: false, step: 1, template: null, isCustom: false },
    }),

  openCardSheet: () => set({ cardSheetOpen: true }),
  closeCardSheet: () => set({ cardSheetOpen: false }),
}));
