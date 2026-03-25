// services/inventoryService.ts
// Inventory API integration for Inventory Terms tab
// APIs:
//   GET  /api/accounts/account-service/           → all available services (master list)
//   GET  /api/accounts/user-account-service/?paginate=false → user's active services
//   POST /api/accounts/user-account-service/      → add a service  { account_service: uuid }
//   PATCH /api/accounts/user-account-service/:id/ → update (toggle active)
//   DELETE /api/accounts/user-account-service/:id/→ remove a service

import { getAuthToken } from '@/lib/api/config';

// ─── Constants ────────────────────────────────────────────────────────────────
const BASE_URL =
  process.env.NEXT_PUBLIC_DJANGO_BASE_URL ??
  'https://django-backend-to6oqnny4a-el.a.run.app';

export const INVENTORY_ENDPOINTS = {
  allServices:  `${BASE_URL}/api/accounts/account-service/`,
  userServices: `${BASE_URL}/api/accounts/user-account-service/`,
  userService:  (id: string) => `${BASE_URL}/api/accounts/user-account-service/${id}/`,
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────

/** One entry from GET /api/accounts/account-service/ */
export interface AccountService {
  id: string;
  name: string;
  is_active: boolean;
  tags: string[];
  description: string | null;
  account_type: string;
}

/** One entry from GET /api/accounts/user-account-service/ */
export interface UserAccountService {
  id: string;                   // user-account-service UUID (used for PATCH / DELETE)
  account_service: {
    id: string;                 // account-service UUID
    name: string;
    is_active: boolean;
  };
  is_active: boolean;
}

/** Shape used internally in the UI */
export interface InventoryUIItem {
  /** user-account-service id — null if not yet added to user's list */
  userServiceId: string | null;
  /** account-service id */
  serviceId: string;
  name: string;
  tags: string[];
  isActive: boolean;
  expanded: boolean;
  /** optimistic saving state */
  isSaving: boolean;
}

// ─── Auth helper (mirrors existing pattern in the file) ──────────────────────

async function getAuthHeader(): Promise<HeadersInit> {
  // Prefer the NextAuth token from config; fall back to localStorage legacy token
  let token: string | null = null;
  try {
    token = await getAuthToken();
  } catch {
    // getAuthToken may not be available in all environments
  }
  if (!token && typeof window !== 'undefined') {
    token = localStorage.getItem('cineartery_auth_token');
  }
  if (!token) throw new Error('Not authenticated. Please login first.');
  return { Authorization: `Bearer ${token}` };
}

// ─── API calls ────────────────────────────────────────────────────────────────

/**
 * Fetch master list of ALL available account services.
 * GET /api/accounts/account-service/?paginate=false
 *
 * Must use paginate=false — the default paginated response only returns
 * ~10 items even though total_count is 32. Without this param services like
 * "Print Media", "Transit Media", etc. are missing from the Add Format modal.
 */
export async function fetchAllServices(): Promise<AccountService[]> {
  const headers = await getAuthHeader();

  // Try fetching without any account_type filter first to get ALL services.
  // Some backends filter by the user's account_type by default — we pass
  // paginate=false to get the complete flat list in one request.
  const res = await fetch(`${INVENTORY_ENDPOINTS.allServices}?paginate=false`, {
    method: 'GET',
    headers: { ...headers, 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok || !json.status) {
    throw new Error(json.message ?? `Failed to fetch services: HTTP ${res.status}`);
  }
  // Handle both paginated { data: { results: [] } } and flat { data: [] }
  const data = json.data;
  const results = (Array.isArray(data) ? data : (data?.results ?? [])) as AccountService[];

  // If the API returned an empty list but we know services exist,
  // it may be filtering by account_type. Log a warning for debugging.
  if (results.length === 0) {
    console.warn(
      '[InventoryTab] fetchAllServices returned 0 results. ' +
      'The backend may be filtering by account_type. ' +
      'Check GET /api/accounts/account-service/ response.'
    );
  }

  return results;
}

/**
 * Fetch this user's already-added services.
 * GET /api/accounts/user-account-service/?paginate=false
 */
export async function fetchUserServices(): Promise<UserAccountService[]> {
  const headers = await getAuthHeader();
  const res = await fetch(`${INVENTORY_ENDPOINTS.userServices}?paginate=false`, {
    method: 'GET',
    headers: { ...headers, 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok || !json.status) {
    throw new Error(json.message ?? `Failed to fetch user services: HTTP ${res.status}`);
  }
  return (json.data?.results ?? []) as UserAccountService[];
}

/**
 * Add a service to the user's account.
 * POST /api/accounts/user-account-service/
 * Body: { account_service: serviceId }
 */
export async function addUserService(serviceId: string): Promise<UserAccountService> {
  if (!serviceId?.trim()) throw new Error('serviceId is required');
  const headers = await getAuthHeader();
  const res = await fetch(INVENTORY_ENDPOINTS.userServices, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify({ account_service: serviceId }),
  });
  const json = await res.json();
  if (!res.ok || !json.status) {
    throw new Error(json.message ?? `Failed to add service: HTTP ${res.status}`);
  }
  return json.data as UserAccountService;
}

/**
 * Toggle active state of a user's service.
 * PATCH /api/accounts/user-account-service/:id/
 * Body: { is_active: boolean }
 */
export async function patchUserService(
  userServiceId: string,
  payload: { is_active?: boolean }
): Promise<UserAccountService> {
  if (!userServiceId?.trim()) throw new Error('userServiceId is required');
  const headers = await getAuthHeader();
  const res = await fetch(INVENTORY_ENDPOINTS.userService(userServiceId), {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.status) {
    throw new Error(json.message ?? `Failed to update service: HTTP ${res.status}`);
  }
  return json.data as UserAccountService;
}

/**
 * Remove a service from the user's account.
 * DELETE /api/accounts/user-account-service/:id/
 */
export async function deleteUserService(userServiceId: string): Promise<void> {
  if (!userServiceId?.trim()) throw new Error('userServiceId is required');
  const headers = await getAuthHeader();
  const res = await fetch(INVENTORY_ENDPOINTS.userService(userServiceId), {
    method: 'DELETE',
    headers: { ...headers },
    cache: 'no-store',
  });
  // DELETE returns 204 No Content on success
  if (!res.ok && res.status !== 204) {
    let msg = `Failed to delete service: HTTP ${res.status}`;
    try {
      const json = await res.json();
      if (json.message) msg = json.message;
    } catch { /* ignore parse error */ }
    throw new Error(msg);
  }
}

// ─── Data merger ─────────────────────────────────────────────────────────────

/**
 * Merge the master service list with the user's active services into
 * a single UI-friendly array.
 *
 * Services the user has already added come first, followed by services
 * they haven't added yet (for the "Add Format" modal list).
 */
export function mergeServicesForUI(
  allServices: AccountService[],
  userServices: UserAccountService[]
): { added: InventoryUIItem[]; available: AccountService[] } {
  // Build a map: account_service.id → UserAccountService
  const userMap = new Map<string, UserAccountService>();
  for (const us of userServices) {
    // Keep only the most-recently-created entry per account_service id
    // (handles the duplicate OTT/Streaming seen in the sample response)
    if (!userMap.has(us.account_service.id)) {
      userMap.set(us.account_service.id, us);
    }
  }

  const added: InventoryUIItem[] = [];
  const availableIds = new Set<string>();

  for (const svc of allServices) {
    const userEntry = userMap.get(svc.id);
    if (userEntry) {
      added.push({
        userServiceId: userEntry.id,
        serviceId: svc.id,
        name: svc.name,
        tags: svc.tags ?? [],
        isActive: userEntry.is_active,
        expanded: false,
        isSaving: false,
      });
    } else {
      availableIds.add(svc.id);
    }
  }

  const available = allServices.filter(s => availableIds.has(s.id));
  return { added, available };
}