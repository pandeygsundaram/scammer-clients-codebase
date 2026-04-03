import { create } from 'zustand';

interface UserProfile {
  name: string;
  email?: string;
  role?: string;
}

interface UserState {
  profile: UserProfile;
  setProfile: (next: Partial<UserProfile>) => void;
  setInitialProfile: (profile: UserProfile) => void;
}

export const useUserStore = create<UserState>((set) => ({
  profile: { name: 'User' },
  setProfile: (next: Partial<UserProfile>) =>
    set((state) => ({ profile: { ...state.profile, ...next } })),
  setInitialProfile: (profile: UserProfile) => set({ profile }),
}));
