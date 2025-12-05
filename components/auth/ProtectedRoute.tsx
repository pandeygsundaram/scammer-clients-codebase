'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const LOGIN_URL = process.env.NEXT_PUBLIC_LOGIN_URL || 'https://script-writer.cineartery.com/auth/login';

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isAuthEnabled } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Skip auth check if authentication is disabled
    if (!isAuthEnabled) {
      console.log('🔓 Auth is disabled - Allowing access');
      return;
    }

    if (!isLoading && !isAuthenticated) {
      // Redirect to external login page
      console.log('🔒 Not authenticated - Redirecting to login');
      window.location.href = LOGIN_URL;
    }
  }, [isAuthenticated, isLoading, isAuthEnabled]);

  // Show loading state
  if (isLoading && isAuthEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render children if not authenticated (and auth is enabled)
  if (!isAuthenticated && isAuthEnabled) {
    return null;
  }

  return <>{children}</>;
}