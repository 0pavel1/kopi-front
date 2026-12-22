import { create } from 'zustand';

export type OverviewFilterType = 'all' | 'trial' | 'shared';

interface OverviewFilterState {
  filter: OverviewFilterType;
  cardFilter: string;
  setFilter: (filter: OverviewFilterType) => void;
  setCardFilter: (cardId: string) => void;
  resetCardIfMatches: (cardId: string) => void;
}

export const useOverviewFilterStore = create<OverviewFilterState>((set) => ({
  filter: 'all',
  cardFilter: 'all',
  setFilter: (filter) => set({ filter }),
  setCardFilter: (cardFilter) => set({ cardFilter }),
  resetCardIfMatches: (cardId) =>
    set((s) => (s.cardFilter === cardId ? { cardFilter: 'all' } : s)),
}));
