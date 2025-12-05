'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface User {
  id: string;
  email?: string;
  name?: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthEnabled: boolean;
  login: (token: string, userData?: Partial<User>) => void;
  logout: () => void;
  getToken: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = 'cineartery_auth_token';
const USER_DATA_KEY = 'cineartery_user_data';

// Check if auth is disabled via environment variable
const IS_AUTH_DISABLED = process.env.NEXT_PUBLIC_DISABLE_AUTH === 'true';
const LOGIN_URL = process.env.NEXT_PUBLIC_LOGIN_URL || 'https://script-writer.cineartery.com/auth/login';

// Mock user for testing when auth is disabled
const MOCK_USER: User = {
  id: 'test-user',
  email: 'test@cineartery.com',
  name: 'Test User',
  token: 'mock-token-for-testing',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        // If auth is disabled, use mock user
        if (IS_AUTH_DISABLED) {
          console.log('🔓 Authentication is DISABLED - Using mock user for testing');
          setUser(MOCK_USER);
          setIsLoading(false);
          return;
        }

        // Normal auth flow
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        const userData = localStorage.getItem(USER_DATA_KEY);

        if (token) {
          const parsedUser = userData ? JSON.parse(userData) : {};
          setUser({
            id: parsedUser.id || 'user',
            email: parsedUser.email,
            name: parsedUser.name,
            token,
          });
        }
      } catch (error) {
        console.error('Error loading user:', error);
        if (!IS_AUTH_DISABLED) {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          localStorage.removeItem(USER_DATA_KEY);
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = (token: string, userData?: Partial<User>) => {
    if (IS_AUTH_DISABLED) {
      console.warn('🔓 Login called but auth is disabled');
      return;
    }

    try {
      const newUser: User = {
        id: userData?.id || 'user',
        email: userData?.email,
        name: userData?.name,
        token,
      };

      localStorage.setItem(AUTH_TOKEN_KEY, token);
      localStorage.setItem(USER_DATA_KEY, JSON.stringify(newUser));
      setUser(newUser);
      
      toast.success('Successfully logged in!');
      router.push('/newspaper');
    } catch (error) {
      console.error('Error during login:', error);
      toast.error('Login failed');
    }
  };

  const logout = () => {
    if (IS_AUTH_DISABLED) {
      console.warn('🔓 Logout called but auth is disabled');
      toast.info('Authentication is disabled for testing');
      return;
    }

    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(USER_DATA_KEY);
      setUser(null);
      
      toast.success('Successfully logged out');
      window.location.href = LOGIN_URL;
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const getToken = (): string | null => {
    if (IS_AUTH_DISABLED) {
      return MOCK_USER.token;
    }
    return user?.token || localStorage.getItem(AUTH_TOKEN_KEY);
  };

  const isAuthenticated = IS_AUTH_DISABLED ? true : !!user;

  return (
    <AuthContext.Provider
      value={{
        user: IS_AUTH_DISABLED ? MOCK_USER : user,
        isAuthenticated,
        isLoading,
        isAuthEnabled: !IS_AUTH_DISABLED,
        login,
        logout,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}