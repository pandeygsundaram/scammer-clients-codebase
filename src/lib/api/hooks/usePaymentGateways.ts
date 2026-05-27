/**
 * TanStack Query hooks for payment gateways
 * 
 * Features:
 * - Caches payment gateways for 5 minutes
 * - Provides CRUD mutations with automatic cache invalidation
 * - Handles pagination
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPaymentGateways,
  createPaymentGateway,
  updatePaymentGateway,
  deletePaymentGateway,
  type PaymentGateway,
} from '../services/accountService';

// Query key factory
export const paymentGatewaysKeys = {
  all: ['paymentGateways'] as const,
  lists: () => [...paymentGatewaysKeys.all, 'list'] as const,
  list: (page: number) => [...paymentGatewaysKeys.lists(), page] as const,
};

/**
 * Hook to fetch and cache payment gateways
 * 
 * @param page - Page number (default: 1)
 * @returns Query result with gateways, total count, loading state, and error
 * 
 * @example
 * ```tsx
 * const { data, isLoading } = usePaymentGateways(1);
 * 
 * if (isLoading) return <Spinner />;
 * 
 * return (
 *   <div>
 *     {data?.results.map(gw => (
 *       <div key={gw.id}>{gw.name}</div>
 *     ))}
 *     <p>Total: {data?.total_count}</p>
 *   </div>
 * );
 * ```
 */
export function usePaymentGateways(page = 1) {
  return useQuery({
    queryKey: paymentGatewaysKeys.list(page),
    queryFn: () => getPaymentGateways(page),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes
    retry: 2,
  });
}

/**
 * Hook to create a new payment gateway
 * 
 * @returns Mutation object with mutate function
 * 
 * @example
 * ```tsx
 * const { mutate, isPending } = useCreatePaymentGateway();
 * 
 * const handleAdd = () => {
 *   mutate({ name: 'razorpay', payment_link: '' }, {
 *     onSuccess: () => toast.success('Gateway added!'),
 *   });
 * };
 * ```
 */
export function useCreatePaymentGateway() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payment_link }: { name: string; payment_link: string }) =>
      createPaymentGateway(name, payment_link),
    onSuccess: () => {
      // Invalidate all gateway lists
      queryClient.invalidateQueries({ queryKey: paymentGatewaysKeys.lists() });
    },
  });
}

/**
 * Hook to update a payment gateway
 * 
 * @returns Mutation object with mutate function
 * 
 * @example
 * ```tsx
 * const { mutate } = useUpdatePaymentGateway();
 * 
 * const handleUpdate = (gw: PaymentGateway) => {
 *   mutate({ id: gw.id!, name: gw.name, payment_link: gw.payment_link });
 * };
 * ```
 */
export function useUpdatePaymentGateway() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name, payment_link }: { id: string; name: string; payment_link: string }) =>
      updatePaymentGateway(id, name, payment_link),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentGatewaysKeys.lists() });
    },
  });
}

/**
 * Hook to delete a payment gateway
 * 
 * @returns Mutation object with mutate function
 * 
 * @example
 * ```tsx
 * const { mutate } = useDeletePaymentGateway();
 * 
 * const handleDelete = (id: string) => {
 *   mutate(id, {
 *     onSuccess: () => toast.success('Gateway deleted!'),
 *   });
 * };
 * ```
 */
export function useDeletePaymentGateway() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePaymentGateway,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentGatewaysKeys.lists() });
    },
  });
}
