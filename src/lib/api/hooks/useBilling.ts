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
  billingDetails: () => [...billingKeys.all, 'billing-details'] as const,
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

// ─── useBillingDetails ────────────────────────────────────────────────────────
// Fetches billing details (billing address for subscription)
// Note: This may fail for trial users who haven't set up billing yet
export function useBillingDetails() {
  return useQuery({
    queryKey: billingKeys.billingDetails(),
    queryFn: async () => {
      console.log('[useBillingDetails] Fetching billing details...');
      try {
        const data = await getPaymentDetails();
        console.log('[useBillingDetails] Billing details loaded:', data);
        return data;
      } catch (error) {
        console.info('[useBillingDetails] No billing details yet (likely trial user)');
        // Return null for trial users without billing setup
        return null;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes
    retry: false, // Don't retry if billing details don't exist
    refetchOnWindowFocus: true, // Refetch when tab is focused
  });
}

// ─── useUpdateBillingDetails ──────────────────────────────────────────────────
// Updates billing details (billing address for subscription)
export function useUpdateBillingDetails() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => {
      console.log('[useUpdateBillingDetails] Updating billing details...');
      return patchPaymentDetails(formData);
    },
    onSuccess: (responseData) => {
      console.log('[useUpdateBillingDetails] ========== SUCCESS ==========');
      console.log('[useUpdateBillingDetails] Response data:', responseData);
      console.log('[useUpdateBillingDetails] billing_details in response:', responseData?.billing_details);
      
      // Update cache with new data (immediate update)
      queryClient.setQueryData(billingKeys.billingDetails(), responseData);
      
      // Invalidate ONLY billing details query (not subscription or transactions)
      queryClient.invalidateQueries({ 
        queryKey: billingKeys.billingDetails(),
        exact: true, // Only invalidate this exact query, not child queries
      });
      
      console.log('[useUpdateBillingDetails] Cache updated and billing details invalidated');
      console.log('[useUpdateBillingDetails] =====================================');
    },
    onError: (error) => {
      console.error('[useUpdateBillingDetails] Error:', error);
    },
  });
}
