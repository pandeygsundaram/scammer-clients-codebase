/**
 * lib/api/auth-utils.ts
 * Shared authentication logic for API clients.
 */

import axios from 'axios';

let cachedAuthToken: string | null = null;
let cachedAuthTokenAt = 0;
let authTokenRequest: Promise<string | null> | null = null;
const AUTH_TOKEN_TTL_MS = 15_000;

/**
 * Get authentication token from NextAuth session
 * This fetches the token from the server-side session via API endpoint
 */
export async function getAuthToken(): Promise<string | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  const now = Date.now();
  if (cachedAuthToken && now - cachedAuthTokenAt < AUTH_TOKEN_TTL_MS) {
    return cachedAuthToken;
  }

  if (authTokenRequest) {
    return authTokenRequest;
  }

  authTokenRequest = (async () => {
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
        cachedAuthToken = data.token;
        cachedAuthTokenAt = Date.now();
        return data.token;
      }

      cachedAuthToken = null;
      cachedAuthTokenAt = 0;
      return null;
    } catch (error: any) {
      cachedAuthToken = null;
      cachedAuthTokenAt = 0;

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
    } finally {
      authTokenRequest = null;
    }
  })();

  return authTokenRequest;
}

/**
 * Get authentication token without redirecting
 */
export async function getAuthTokenSilent(): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  const now = Date.now();
  if (cachedAuthToken && now - cachedAuthTokenAt < AUTH_TOKEN_TTL_MS) {
    return cachedAuthToken;
  }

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
    cachedAuthToken = data.token || null;
    cachedAuthTokenAt = cachedAuthToken ? Date.now() : 0;
    return cachedAuthToken;
  } catch {
    cachedAuthToken = null;
    cachedAuthTokenAt = 0;
    return null;
  }
}

/**
 * Drop the cached access token so the next getAuthToken() re-reads the session
 * (which triggers the server-side silent refresh in the NextAuth jwt callback).
 * Used by the 401 retry path.
 */
export function invalidateAuthTokenCache(): void {
  cachedAuthToken = null;
  cachedAuthTokenAt = 0;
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
