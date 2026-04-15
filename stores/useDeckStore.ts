import { create } from 'zustand';
import { DeckConfig, Faction } from '@/engine/types';
import { getDeckCardsByFaction } from '@/data/cards';

interface DeckState {
  decks: DeckConfig[];
  currentDeck: DeckConfig | null;
  saveDeck: (deck: DeckConfig) => void;
  deleteDeck: (deckId: string) => void;
  setCurrentDeck: (deck: DeckConfig | null) => void;
  autoFillDeck: (leaderId: string, faction: Faction) => DeckConfig;
}

export const useDeckStore = create<DeckState>((set, get) => ({
  decks: typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('gr-decks') || '[]')
    : [],

  currentDeck: null,

  saveDeck: (deck: DeckConfig) => {
    set((state) => {
      const existing = state.decks.findIndex((d) => d.id === deck.id);
      let newDecks: DeckConfig[];
      if (existing >= 0) {
        newDecks = state.decks.map((d) => (d.id === deck.id ? deck : d));
      } else {
        newDecks = [...state.decks, deck];
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('gr-decks', JSON.stringify(newDecks));
      }
      return { decks: newDecks };
    });
  },

  deleteDeck: (deckId: string) => {
    set((state) => {
      const newDecks = state.decks.filter((d) => d.id !== deckId);
      if (typeof window !== 'undefined') {
        localStorage.setItem('gr-decks', JSON.stringify(newDecks));
      }
      return { decks: newDecks };
    });
  },

  setCurrentDeck: (deck: DeckConfig | null) => {
    set({ currentDeck: deck });
  },

  autoFillDeck: (leaderId: string, faction: Faction): DeckConfig => {
    const factionCards = getDeckCardsByFaction(faction);
    // Sort by cost, then pick best 20
    const sorted = [...factionCards].sort((a, b) => a.cost - b.cost);
    const selected: string[] = [];
    
    for (const card of sorted) {
      if (selected.length >= 20) break;
      // Add up to 2 copies of each non-legendary card
      const copies = card.rarity === 'legendary' || card.rarity === 'epic' ? 1 : 2;
      for (let i = 0; i < copies && selected.length < 20; i++) {
        selected.push(card.id);
      }
    }

    const deck: DeckConfig = {
      id: `deck-${Date.now()}`,
      name: `Deck ${faction}`,
      faction,
      leaderId,
      cardIds: selected,
      createdAt: Date.now(),
    };

    return deck;
  },
}));
