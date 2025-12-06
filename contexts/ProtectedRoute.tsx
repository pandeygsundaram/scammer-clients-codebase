'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isAuthEnabled } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Only redirect if auth is enabled and user is not authenticated
    if (!isLoading && isAuthEnabled && !isAuthenticated) {
      console.log('🔒 Not authenticated, redirecting to login...');
      router.push('/auth/login');
    }
  }, [isAuthenticated, isLoading, isAuthEnabled, router]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // If auth is disabled (mock mode), always allow access
  if (!isAuthEnabled) {
    console.log('🔓 Auth disabled, allowing access');
    return <>{children}</>;
  }

  // Don't render children if not authenticated
  if (!isAuthenticated) {
    console.log('🔒 Not authenticated, rendering null');
    return null;
  }

  // User is authenticated, render children
  return <>{children}</>;
}