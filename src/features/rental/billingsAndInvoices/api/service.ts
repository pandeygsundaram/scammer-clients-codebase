import { api } from "@/lib/api/client";
import type {
  ApiDisputeType,
  ApiInvoice,
  ApiInvoiceStats,
  CreateInvoicePayload,
  InvoiceRole,
  RaiseDisputePayload,
  RecordPaymentPayload,
} from "./types";

// The axios interceptor already unwraps to the response body
// ({ status, message, data }). Lists arrive under data.results.
const unwrapList = <T,>(res: any): T[] =>
  res?.data?.results ?? res?.results ?? (Array.isArray(res?.data) ? res.data : []);
const unwrapData = <T,>(res: any): T => res?.data ?? res;

export const invoiceService = {
  // Invoices I issued (agency/producer view).
  listIssued: async (): Promise<ApiInvoice[]> =>
    unwrapList<ApiInvoice>(
      await api.getWithParams("/agency-invoice/", { paginate: false }),
    ),

  // Invoices billed to me (cast/talent recipient view).
  listReceived: async (): Promise<ApiInvoice[]> =>
    unwrapList<ApiInvoice>(
      await api.getWithParams("/invoices/", { paginate: false }),
    ),

  stats: async (role: InvoiceRole): Promise<ApiInvoiceStats> =>
    unwrapData<ApiInvoiceStats>(
      await api.getWithParams("/invoice-stats/", { role }),
    ),

  detail: async (id: string): Promise<ApiInvoice> =>
    unwrapData<ApiInvoice>(await api.get(`/invoices/${id}/`)),

  recordPayment: async (
    id: string,
    body: RecordPaymentPayload,
  ): Promise<ApiInvoice> =>
    unwrapData<ApiInvoice>(
      await api.post(`/invoices/${id}/record-payment/`, body),
    ),

  markInstalmentPaid: async (instalmentId: string): Promise<ApiInvoice> =>
    unwrapData<ApiInvoice>(
      await api.post(`/instalments/${instalmentId}/mark-paid/`, {}),
    ),

  create: async (body: CreateInvoicePayload): Promise<ApiInvoice> =>
    unwrapData<ApiInvoice>(await api.post("/agency-invoice/", body)),

  disputeTypes: async (): Promise<ApiDisputeType[]> =>
    unwrapList<ApiDisputeType>(await api.get("/dispute-type/")),

  raiseDispute: async (body: RaiseDisputePayload): Promise<any> =>
    unwrapData(await api.post("/raise-dispute/", body)),

  // Disputes I raised.
  myDisputes: async (): Promise<any[]> =>
    unwrapList<any>(await api.get("/raise-dispute/")),

  // Disputes raised against me (producer/issuer).
  disputesAgainstMe: async (): Promise<any[]> =>
    unwrapList<any>(await api.get("/producer-dispute-listing/")),
};
