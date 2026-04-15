import { create } from 'zustand';
import { CollectionEntry } from '@/engine/types';
import { ALL_CARDS } from '@/data/cards';

interface CollectionState {
  collection: CollectionEntry[];
  addCard: (cardId: string) => void;
  addCards: (cardIds: string[]) => void;
  getCount: (cardId: string) => number;
  getTotalOwned: () => number;
  getTotalUnique: () => number;
  hasCard: (cardId: string) => boolean;
  initializeStarterCollection: () => void;
}

export const useCollectionStore = create<CollectionState>((set, get) => ({
  collection: typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('gr-collection') || '[]')
    : [],

  addCard: (cardId: string) => {
    set((state) => {
      const existing = state.collection.find((c) => c.cardId === cardId);
      let newCollection: CollectionEntry[];
      if (existing) {
        newCollection = state.collection.map((c) =>
          c.cardId === cardId ? { ...c, count: c.count + 1 } : c
        );
      } else {
        newCollection = [
          ...state.collection,
          { cardId, count: 1, obtainedAt: Date.now() },
        ];
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('gr-collection', JSON.stringify(newCollection));
      }
      return { collection: newCollection };
    });
  },

  addCards: (cardIds: string[]) => {
    cardIds.forEach((id) => get().addCard(id));
  },

  getCount: (cardId: string) => {
    return get().collection.find((c) => c.cardId === cardId)?.count || 0;
  },

  getTotalOwned: () => {
    return get().collection.reduce((sum, c) => sum + c.count, 0);
  },

  getTotalUnique: () => {
    return get().collection.filter((c) => c.count > 0).length;
  },

  hasCard: (cardId: string) => {
    return (get().collection.find((c) => c.cardId === cardId)?.count || 0) > 0;
  },

  initializeStarterCollection: () => {
    const currentCollection = get().collection;
    if (currentCollection.length > 0) return;
    
    // Give all common cards as starter
    const starterCards = ALL_CARDS
      .filter((c) => c.rarity === 'common' || c.rarity === 'uncommon')
      .map((c) => c.id);
    
    starterCards.forEach((id) => get().addCard(id));
  },
}));
