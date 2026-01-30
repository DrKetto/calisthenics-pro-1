import { create } from 'zustand';
import { Coach, Athlete } from '@/types';

type AppUser = Coach | Athlete;

interface AuthState {
  user: AppUser | null;
  loading: boolean;
  setUser: (user: AppUser | null) => void;
  setLoading: (loading: boolean) => void;
  isCoach: () => boolean;
  isAthlete: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,

  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),

  isCoach: () => get().user?.role === 'coach',
  isAthlete: () => get().user?.role === 'athlete',
}));