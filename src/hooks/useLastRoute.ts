// hooks/useLastRoute.ts
import Cookies from 'js-cookie';

const COOKIE_KEY = 'last_workspace_route';

export function useLastRoute() {
  const saveRoute = (path?: string) => {
    const route = path || window.location.pathname;
    // Only save workspace routes
    if (route.startsWith('/workspace') || route.startsWith('/dashboard')) {
      Cookies.set(COOKIE_KEY, route, { expires: 30 }); // 30 days
    }
  };

  const getRoute = (): string | null => {
    return Cookies.get(COOKIE_KEY) || null;
  };

  const clearRoute = () => {
    Cookies.remove(COOKIE_KEY);
  };

  return { saveRoute, getRoute, clearRoute };
}
