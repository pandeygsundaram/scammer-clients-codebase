import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface User {
  id: string;
  mobile?: string;
  email?: string;
  name?: string;
  token: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthEnabled: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  login: (token: string, userData?: Partial<User>) => void;
  logout: () => void;
}

const AUTH_TOKEN_KEY = "cineartery_auth_token";
const USER_DATA_KEY = "cineartery_user_data";
const IS_AUTH_DISABLED = process.env.NEXT_PUBLIC_DISABLE_AUTH === "true";

const MOCK_USER: User = {
  id: "test-user",
  email: "test@cineartery.com",
  name: "Test User",
  token: "mock-token-for-testing",
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: IS_AUTH_DISABLED ? MOCK_USER : null,
      isAuthenticated: IS_AUTH_DISABLED,
      isLoading: false,
      isAuthEnabled: !IS_AUTH_DISABLED,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setLoading: (isLoading) => set({ isLoading }),

      login: (token, userData) => {
        if (IS_AUTH_DISABLED) return;
        
        const newUser: User = {
          id: userData?.id || "user",
          mobile: userData?.mobile,
          email: userData?.email,
          name: userData?.name,
          token,
        };

        localStorage.setItem(AUTH_TOKEN_KEY, token);
        localStorage.setItem(USER_DATA_KEY, JSON.stringify(newUser));
        set({ user: newUser, isAuthenticated: true });
      },

      logout: () => {
        if (IS_AUTH_DISABLED) return;
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(USER_DATA_KEY);
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
