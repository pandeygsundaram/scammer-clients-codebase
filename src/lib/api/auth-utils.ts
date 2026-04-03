/**
 * lib/api/auth-utils.ts
 * Shared authentication logic for API clients.
 */

import axios from 'axios';

/**
 * Get authentication token from NextAuth session
 * This fetches the token from the server-side session via API endpoint
 */
export async function getAuthToken(): Promise<string | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    // Fetch token from NextAuth API endpoint using raw axios to avoid circular dependency
    const response = await axios.get('/api/auth/get-token', {
      withCredentials: true,
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

    const data = response.data;

    if (data.token) {
      console.log('✅ Auth token retrieved from session');
      return data.token;
    }

    return null;
  } catch (error: any) {
    if (error.response && error.response.status === 401) {
      console.warn('⚠️ Not authenticated. Redirecting to login...');
      const currentPath = window.location.pathname;
      const isAuthPage = currentPath.startsWith('/auth/') || currentPath === '/auth';

      if (!isAuthPage) {
        window.location.href = '/auth/login';
      }
    } else {
      console.error('❌ Error fetching auth token:', error);
    }
    return null;
  }
}

/**
 * Get authentication token without redirecting
 */
export async function getAuthTokenSilent(): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  try {
    const response = await axios.get('/api/auth/get-token', {
      withCredentials: true,
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

    const data = response.data;
    return data.token || null;
  } catch {
    return null;
  }
}

/**
 * Clear all auth data (logout)
 */
export function clearAuthData(): void {
  if (typeof window === 'undefined') return;

  // Clear legacy localStorage items
  localStorage.removeItem('cineartery_auth_token');
  localStorage.removeItem('cineartery_refresh_token');
  localStorage.removeItem('cineartery_user_profile');
  localStorage.removeItem('cineartery_user_data');

  // Clear sessionStorage items
  sessionStorage.removeItem('userAuthenticated');
  sessionStorage.removeItem('isNewUser');

  // Redirect to NextAuth signout
  window.location.href = '/api/auth/signout';

  console.log('🔒 Logging out via NextAuth...');
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const token = await getAuthTokenSilent();
  return !!token;
}

export function getAuthHeaderValue(token: string): string {
  return `Bearer ${token}`;
}
