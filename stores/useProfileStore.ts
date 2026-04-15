import { create } from 'zustand';
import { PlayerProfile } from '@/engine/types';

const DEFAULT_PROFILE: PlayerProfile = {
  name: 'Commandant',
  level: 1,
  xp: 0,
  xpToNext: 100,
  gamesPlayed: 0,
  gamesWon: 0,
  packsOpened: 0,
  favoriteCardId: null,
  createdAt: Date.now(),
};

interface ProfileState {
  profile: PlayerProfile;
  updateProfile: (updates: Partial<PlayerProfile>) => void;
  addXp: (amount: number) => void;
  recordGame: (won: boolean) => void;
  recordPackOpened: () => void;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('gr-profile') || JSON.stringify(DEFAULT_PROFILE))
    : DEFAULT_PROFILE,

  updateProfile: (updates: Partial<PlayerProfile>) => {
    set((state) => {
      const newProfile = { ...state.profile, ...updates };
      if (typeof window !== 'undefined') {
        localStorage.setItem('gr-profile', JSON.stringify(newProfile));
      }
      return { profile: newProfile };
    });
  },

  addXp: (amount: number) => {
    set((state) => {
      let xp = state.profile.xp + amount;
      let level = state.profile.level;
      let xpToNext = state.profile.xpToNext;

      while (xp >= xpToNext) {
        xp -= xpToNext;
        level += 1;
        xpToNext = Math.floor(xpToNext * 1.5);
      }

      const newProfile = { ...state.profile, xp, level, xpToNext };
      if (typeof window !== 'undefined') {
        localStorage.setItem('gr-profile', JSON.stringify(newProfile));
      }
      return { profile: newProfile };
    });
  },

  recordGame: (won: boolean) => {
    const state = get();
    state.updateProfile({
      gamesPlayed: state.profile.gamesPlayed + 1,
      gamesWon: state.profile.gamesWon + (won ? 1 : 0),
    });
    state.addXp(won ? 50 : 20);
  },

  recordPackOpened: () => {
    const state = get();
    state.updateProfile({
      packsOpened: state.profile.packsOpened + 1,
    });
    state.addXp(10);
  },
}));
