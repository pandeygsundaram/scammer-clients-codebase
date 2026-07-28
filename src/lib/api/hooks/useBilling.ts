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
  transactions: (page = 1, limit = 10) =>
    [...billingKeys.all, 'transactions', page, limit] as const,
  billingDetails: () => [...billingKeys.all, 'billing-details'] as const,
};

// ─── useSubscriptionDetails ───────────────────────────────────────────────────
// Fetches subscription details (plan, status, features, trial info)
export function useSubscriptionDetails() {
  return useQuery({
    queryKey: billingKeys.subscription(),
    queryFn: async () => {
      const data = await getSubscriptionDetails();
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes
  });
}

// ─── useTransactionDetails ────────────────────────────────────────────────────
// Fetches transaction history
export function useTransactionDetails(page = 1, limit = 10) {
  return useQuery({
    queryKey: billingKeys.transactions(page, limit),
    queryFn: async () => {
      const data = await getTransactionDetails(page, limit);
      return data;
    },
    // Keep the previous page visible while the next one loads, so paging
    // doesn't flash an empty table.
    placeholderData: (prev) => prev,
    // Always refetch when the Billing view mounts or the window regains focus
    // (e.g. returning from a Razorpay popup), so new payments show without a
    // manual refresh. Explicit invalidation (useInvalidateBilling) covers
    // payments completed while already on the page.
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    staleTime: 30 * 1000,  // 30s
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Invalidate every billing query (subscription, transactions, billing details)
// after a payment / refund so the UI reflects it immediately.
export function useInvalidateBilling() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: billingKeys.all });
}

// ─── useBillingDetails ────────────────────────────────────────────────────────
// Fetches billing details (billing address for subscription)
// Note: This may fail for trial users who haven't set up billing yet
export function useBillingDetails() {
  return useQuery({
    queryKey: billingKeys.billingDetails(),
    queryFn: async () => {
      try {
        const data = await getPaymentDetails();
        return data;
      } catch (error) {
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
      return patchPaymentDetails(formData);
    },
    onSuccess: (responseData) => {
      // Update cache with new data (immediate update)
      queryClient.setQueryData(billingKeys.billingDetails(), responseData);
      
      // Invalidate ONLY billing details query (not subscription or transactions)
      queryClient.invalidateQueries({ 
        queryKey: billingKeys.billingDetails(),
        exact: true, // Only invalidate this exact query, not child queries
      });
    },
    onError: (error) => {
      // Error will be handled by the component
    },
  });
}
