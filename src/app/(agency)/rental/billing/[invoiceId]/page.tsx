import { InvoiceDetailView } from "@/features/rental/billingsAndInvoices/components/InvoiceDetailView";

export default async function RentalInvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ invoiceId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { invoiceId } = await params;
  const { tab } = await searchParams;

  return (
    <InvoiceDetailView
      invoiceId={invoiceId}
      role="issuer"
      initialTab={tab === "dispute" ? "dispute" : "details"}
    />
  );
}
