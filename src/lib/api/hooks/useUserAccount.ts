/**
 * TanStack Query hook for user account data
 * 
 * Features:
 * - Caches user account data for 5 minutes
 * - Automatically refetches in background when stale
 * - Provides mutation for updates with automatic cache invalidation
 * - Handles loading and error states
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUserAccount, patchUserAccount, type UserAccountData } from '../services/accountService';

// Query key factory for type-safe keys
export const userAccountKeys = {
  all: ['userAccount'] as const,
  detail: () => [...userAccountKeys.all, 'detail'] as const,
};

/**
 * Hook to fetch and cache user account data
 * 
 * @returns Query result with user account data, loading state, and error
 * 
 * @example
 * ```tsx
 * const { data, isLoading, error } = useUserAccount();
 * 
 * if (isLoading) return <Spinner />;
 * if (error) return <Error message={error.message} />;
 * 
 * return <div>{data.registered_name}</div>;
 * ```
 */
export function useUserAccount() {
  return useQuery({
    queryKey: userAccountKeys.detail(),
    queryFn: getUserAccount,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes (formerly cacheTime)
    retry: 2,
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to update user account data
 * 
 * Features:
 * - Automatically invalidates cache on success
 * - Provides loading and error states
 * - Returns updated data from server
 * 
 * @returns Mutation object with mutate function and states
 * 
 * @example
 * ```tsx
 * const { mutate, isPending, error } = useUpdateUserAccount();
 * 
 * const handleSave = async () => {
 *   const fd = buildUserAccountFormData(...);
 *   mutate(fd, {
 *     onSuccess: (data) => {
 *       toast.success('Saved!');
 *     },
 *     onError: (error) => {
 *       toast.error(error.message);
 *     }
 *   });
 * };
 * ```
 */
export function useUpdateUserAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patchUserAccount,
    onSuccess: (data) => {
      // Update cache with new data
      queryClient.setQueryData(userAccountKeys.detail(), data);
      
      // Invalidate to trigger background refetch
      queryClient.invalidateQueries({ queryKey: userAccountKeys.all });
    },
    onError: (error) => {
      console.error('[useUpdateUserAccount] Error:', error);
    },
  });
}
