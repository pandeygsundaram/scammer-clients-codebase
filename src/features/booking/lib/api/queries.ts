/**
 * React Query hooks for the Booking & Call Sheets feature.
 *
 * Follows the audition feature's `queries.ts` conventions: namespaced,
 * kebab-case query keys and mutations that invalidate the relevant lists.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { bookingService } from "./booking";
import type { OrderRole } from "./orderDetail";
import { adOrderAPI } from "@/lib/api/ad-order";
import type {
  BookingFilters,
  CallSheetFilters,
  CreateBookingPayload,
  CreateCallSheetPayload,
} from "../utils/types";

export const bookingKeys = {
  callSheets: (projectId: string, filters?: CallSheetFilters) =>
    ["call-sheets", projectId, filters ?? {}] as const,
  callSheet: (id: string) => ["call-sheet", id] as const,
  bookings: (projectId: string, filters?: BookingFilters) =>
    ["bookings", projectId, filters ?? {}] as const,
};

// ----- Call Sheets -----

export function useCallSheetsQuery(projectId: string, filters?: CallSheetFilters) {
  return useQuery({
    queryKey: bookingKeys.callSheets(projectId, filters),
    queryFn: () => bookingService.getCallSheets(projectId, filters),
    enabled: !!projectId,
  });
}

export function useCallSheetQuery(id: string) {
  return useQuery({
    queryKey: bookingKeys.callSheet(id),
    queryFn: () => bookingService.getCallSheet(id),
    enabled: !!id,
  });
}

export function useCreateCallSheetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCallSheetPayload) => bookingService.createCallSheet(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["call-sheets"] }),
  });
}

export function useUpdateCallSheetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateCallSheetPayload> }) =>
      bookingService.updateCallSheet(id, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["call-sheets"] });
      qc.invalidateQueries({ queryKey: bookingKeys.callSheet(vars.id) });
    },
  });
}

export function useDeleteCallSheetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bookingService.deleteCallSheet(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["call-sheets"] }),
  });
}

// ----- Bookings -----

export function useBookingsQuery(projectId: string, filters?: BookingFilters) {
  return useQuery({
    queryKey: bookingKeys.bookings(projectId, filters),
    queryFn: () => bookingService.getBookings(projectId, filters),
    enabled: !!projectId,
  });
}

/** Non-producer "Jobs" list (agency-order endpoint), not scoped to a project. */
export function useJobsQuery(filters?: BookingFilters, enabled = true) {
  return useQuery({
    queryKey: ["jobs", filters ?? {}] as const,
    queryFn: () => bookingService.getJobs(filters),
    enabled,
  });
}

/** Full order detail for the "View Details" screen (role-aware endpoint). */
export function useOrderDetailQuery(orderId: string, role: OrderRole) {
  return useQuery({
    queryKey: ["order-detail", role, orderId] as const,
    queryFn: () => bookingService.getOrderDetailFull(orderId, role),
    enabled: !!orderId,
  });
}

export function useCreateBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => bookingService.createBooking(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

export function useUpdateBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateBookingPayload> }) =>
      bookingService.updateBooking(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

export function useDeleteBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bookingService.deleteBooking(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

// ----- Row-detail CTA mutations (real ad-order endpoints) -----
// Each refreshes the bookings list on success so the row reflects the new state.

export function useCancelBookingItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderItemId, reason }: { orderItemId: string; reason?: string }) =>
      adOrderAPI.cancelOrderItem(orderItemId, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["order-detail"] });
    },
  });
}

export function useRescheduleBookingItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderItemId,
      dates,
    }: {
      orderItemId: string;
      dates: { from_date?: string; to_date?: string; start_time?: string; end_time?: string };
    }) => adOrderAPI.rescheduleOrderItem(orderItemId, dates),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["order-detail"] });
    },
  });
}

export function useCloseBookingItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderItemId, otp }: { orderItemId: string; otp: string }) =>
      adOrderAPI.verifyCompletionOtp(orderItemId, otp),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["order-detail"] });
    },
  });
}

export function useSendBookingDetails() {
  return useMutation({
    mutationFn: ({
      orderItemId,
      subject,
      message,
    }: {
      orderItemId: string;
      subject?: string;
      message?: string;
    }) => adOrderAPI.sendBookingDetails(orderItemId, { subject, message }),
  });
}

export function useVerifyBookingOtp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, otp }: { orderId: string; otp: string }) =>
      adOrderAPI.verifyBookingOtp(orderId, otp),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

/** Non-producer accept/reject of a job line item; refreshes the Jobs list. */
export function useUpdateAgencyItemStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderItemId,
      orderStatus,
      reason,
    }: {
      orderItemId: string;
      orderStatus: string;
      reason?: string;
    }) => adOrderAPI.updateAgencyItemStatus(orderItemId, orderStatus, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["order-detail"] });
    },
  });
}
