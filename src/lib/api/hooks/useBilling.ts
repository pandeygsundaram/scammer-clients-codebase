// lib/api/hooks/useBilling.ts
// TanStack Query hooks for Billing/Subscription APIs

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSubscriptionDetails,
  getTransactionDetails,
  getPaymentDetails,
  patchPaymentDetails,
  type SubscriptionDetails,
  type TransactionDetails,
  type FullAccountData,
} from '@/lib/api/services/accountService';

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const billingKeys = {
  all: ['billing'] as const,
  subscription: () => [...billingKeys.all, 'subscription'] as const,
  transactions: () => [...billingKeys.all, 'transactions'] as const,
  paymentDetails: () => [...billingKeys.all, 'payment-details'] as const,
};

// ─── useSubscriptionDetails ───────────────────────────────────────────────────
// Fetches subscription details (plan, status, features, trial info)
export function useSubscriptionDetails() {
  return useQuery({
    queryKey: billingKeys.subscription(),
    queryFn: async () => {
      console.log('[useSubscriptionDetails] Fetching subscription details...');
      const data = await getSubscriptionDetails();
      console.log('[useSubscriptionDetails] Subscription data:', data);
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes
  });
}

// ─── useTransactionDetails ────────────────────────────────────────────────────
// Fetches transaction history
export function useTransactionDetails() {
  return useQuery({
    queryKey: billingKeys.transactions(),
    queryFn: async () => {
      console.log('[useTransactionDetails] Fetching transaction history...');
      const data = await getTransactionDetails();
      console.log('[useTransactionDetails] Transactions:', data.results.length);
      return data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000,    // 5 minutes
  });
}

// ─── usePaymentDetails ────────────────────────────────────────────────────────
// Fetches payment/billing details
// Note: This may fail for trial users who haven't set up billing yet
export function usePaymentDetails() {
  return useQuery({
    queryKey: billingKeys.paymentDetails(),
    queryFn: async () => {
      console.log('[usePaymentDetails] Fetching payment details...');
      try {
        const data = await getPaymentDetails();
        console.log('[usePaymentDetails] Payment details loaded');
        return data;
      } catch (error) {
        console.info('[usePaymentDetails] No payment details yet (likely trial user)');
        // Return null for trial users without billing setup
        return null;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes
    retry: false, // Don't retry if payment details don't exist
  });
}

// ─── useUpdatePaymentDetails ──────────────────────────────────────────────────
// Updates payment/billing details
export function useUpdatePaymentDetails() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => {
      console.log('[useUpdatePaymentDetails] Updating payment details...');
      return patchPaymentDetails(formData);
    },
    onSuccess: (data) => {
      console.log('[useUpdatePaymentDetails] Success! Invalidating queries...', data);
      // Invalidate payment details query to trigger refetch
      queryClient.invalidateQueries({ queryKey: billingKeys.paymentDetails() });
      console.log('[useUpdatePaymentDetails] Queries invalidated');
    },
    onError: (error) => {
      console.error('[useUpdatePaymentDetails] Error:', error);
    },
  });
}
