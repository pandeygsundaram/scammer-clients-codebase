/**
 * TanStack Query hook for statistics list (label options)
 * 
 * Features:
 * - Caches statistics options for 10 minutes (rarely changes)
 * - Automatically refetches in background when stale
 * - Provides loading and error states
 */

import { useQuery } from '@tanstack/react-query';
import { getStatisticsList, type StatisticOption } from '../services/accountService';

// Query key factory
export const statisticsKeys = {
  all: ['statistics'] as const,
  list: () => [...statisticsKeys.all, 'list'] as const,
};

/**
 * Hook to fetch and cache statistics list
 * 
 * @returns Query result with statistics options, loading state, and error
 * 
 * @example
 * ```tsx
 * const { data: options, isLoading } = useStatisticsList();
 * 
 * if (isLoading) return <Spinner />;
 * 
 * return (
 *   <select>
 *     {options?.map(opt => (
 *       <option key={opt.id} value={opt.id}>{opt.name}</option>
 *     ))}
 *   </select>
 * );
 * ```
 */
export function useStatisticsList() {
  return useQuery({
    queryKey: statisticsKeys.list(),
    queryFn: getStatisticsList,
    staleTime: 10 * 60 * 1000, // 10 minutes (options rarely change)
    gcTime: 30 * 60 * 1000,    // 30 minutes
    retry: 2,
    refetchOnWindowFocus: false, // Don't refetch on window focus (static data)
  });
}
