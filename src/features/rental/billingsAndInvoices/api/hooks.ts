import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { invoiceService } from "./service";
import { mapApiInvoice, mapStats } from "./mappers";
import type {
  CreateInvoicePayload,
  InvoiceRole,
  RaiseDisputePayload,
  RecordPaymentPayload,
} from "./types";

export const invoiceKeys = {
  all: ["invoices"] as const,
  list: (role: InvoiceRole) => [...invoiceKeys.all, "list", role] as const,
  stats: (role: InvoiceRole) => [...invoiceKeys.all, "stats", role] as const,
  disputeTypes: () => [...invoiceKeys.all, "dispute-types"] as const,
  myDisputes: () => [...invoiceKeys.all, "my-disputes"] as const,
};

const errMsg = (e: any, fallback: string) =>
  e?.response?.data?.message || e?.message || fallback;

export function useInvoices(role: InvoiceRole) {
  return useQuery({
    queryKey: invoiceKeys.list(role),
    queryFn: async () => {
      const raw =
        role === "issuer"
          ? await invoiceService.listIssued()
          : await invoiceService.listReceived();
      return raw.map(mapApiInvoice);
    },
    staleTime: 30_000,
  });
}

export function useInvoiceStats(role: InvoiceRole) {
  return useQuery({
    queryKey: invoiceKeys.stats(role),
    queryFn: async () => mapStats(await invoiceService.stats(role)),
    staleTime: 30_000,
  });
}

// Invalidate list + stats for the active role after any mutation.
function useInvalidateInvoices(role: InvoiceRole) {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: invoiceKeys.list(role) });
    qc.invalidateQueries({ queryKey: invoiceKeys.stats(role) });
  };
}

export function useRecordPayment(role: InvoiceRole) {
  const invalidate = useInvalidateInvoices(role);
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: RecordPaymentPayload }) =>
      invoiceService.recordPayment(id, body),
    onSuccess: () => {
      toast.success("Payment recorded");
      invalidate();
    },
    onError: (e: any) => toast.error(errMsg(e, "Couldn't record payment")),
  });
}

export function useMarkInstalmentPaid(role: InvoiceRole) {
  const invalidate = useInvalidateInvoices(role);
  return useMutation({
    mutationFn: (instalmentId: string) =>
      invoiceService.markInstalmentPaid(instalmentId),
    onSuccess: () => {
      toast.success("Instalment marked paid");
      invalidate();
    },
    onError: (e: any) => toast.error(errMsg(e, "Couldn't update instalment")),
  });
}

export function useCreateInvoice(role: InvoiceRole = "issuer") {
  const invalidate = useInvalidateInvoices(role);
  return useMutation({
    mutationFn: (body: CreateInvoicePayload) => invoiceService.create(body),
    onSuccess: () => {
      toast.success("Invoice created");
      invalidate();
    },
    onError: (e: any) => toast.error(errMsg(e, "Couldn't create invoice")),
  });
}

export function useDisputeTypes() {
  return useQuery({
    queryKey: invoiceKeys.disputeTypes(),
    queryFn: () => invoiceService.disputeTypes(),
    staleTime: 5 * 60_000,
  });
}

export function useRaiseDispute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: RaiseDisputePayload) => invoiceService.raiseDispute(body),
    onSuccess: () => {
      toast.success("Dispute raised");
      qc.invalidateQueries({ queryKey: invoiceKeys.myDisputes() });
    },
    onError: (e: any) => toast.error(errMsg(e, "Couldn't raise dispute")),
  });
}
