// services/inventoryService.ts
import apiClient from '@/lib/api-client';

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

// ─── API calls ────────────────────────────────────────────────────────────────

/**
 * Fetch master list of ALL available account services.
 * GET /api/accounts/account-service/?paginate=false
 */
export async function fetchAllServices(): Promise<AccountService[]> {
  try {
    const res = await apiClient.get('/api/accounts/account-service/', {
      params: { paginate: 'false' }
    }) as any;
    
    const data = res.data || res;
    // Handle both paginated { data: { results: [] } } and flat { data: [] }
    const results = (Array.isArray(data) ? data : (data?.results ?? [])) as AccountService[];

    if (results.length === 0) {
      console.warn('[InventoryTab] fetchAllServices returned 0 results.');
    }

    return results;
  } catch (error) {
    console.error('❌ Error fetching services:', error);
    throw error;
  }
}

/**
 * Fetch this user's already-added services.
 * GET /api/accounts/user-account-service/?paginate=false
 */
export async function fetchUserServices(): Promise<UserAccountService[]> {
  try {
    const res = await apiClient.get('/api/accounts/user-account-service/', {
      params: { paginate: 'false' }
    }) as any;
    
    const data = res.data || res;
    return (data?.results ?? data ?? []) as UserAccountService[];
  } catch (error) {
    console.error('❌ Error fetching user services:', error);
    throw error;
  }
}

/**
 * Add a service to the user's account.
 * POST /api/accounts/user-account-service/
 * Body: { account_service: serviceId }
 */
export async function addUserService(serviceId: string): Promise<UserAccountService> {
  if (!serviceId?.trim()) throw new Error('serviceId is required');
  try {
    const res = await apiClient.post('/api/accounts/user-account-service/', { 
      account_service: serviceId 
    }) as any;
    return (res.data || res) as UserAccountService;
  } catch (error) {
    console.error('❌ Error adding user service:', error);
    throw error;
  }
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
  try {
    const res = await apiClient.patch(`/api/accounts/user-account-service/${userServiceId}/`, payload) as any;
    return (res.data || res) as UserAccountService;
  } catch (error) {
    console.error('❌ Error patching user service:', error);
    throw error;
  }
}

/**
 * Remove a service from the user's account.
 * DELETE /api/accounts/user-account-service/:id/
 */
export async function deleteUserService(userServiceId: string): Promise<void> {
  if (!userServiceId?.trim()) throw new Error('userServiceId is required');
  try {
    await apiClient.delete(`/api/accounts/user-account-service/${userServiceId}/`);
  } catch (error) {
    console.error('❌ Error deleting user service:', error);
    throw error;
  }
}

// ─── Data merger ─────────────────────────────────────────────────────────────

/**
 * Merge the master service list with the user's active services into
 * a single UI-friendly array.
 */
export function mergeServicesForUI(
  allServices: AccountService[],
  userServices: UserAccountService[]
): { added: InventoryUIItem[]; available: AccountService[] } {
  const userMap = new Map<string, UserAccountService>();
  for (const us of userServices) {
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
