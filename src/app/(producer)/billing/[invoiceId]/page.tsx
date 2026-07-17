import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { InvoiceDetailView } from "@/features/rental/billingsAndInvoices/components/InvoiceDetailView";
import { BillingTopbarSlot } from "../BillingTopbarSlot";

export default async function ProducerInvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ invoiceId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await auth();
  if (!session) {
    redirect("/auth/login");
  }

  const { invoiceId } = await params;
  const { tab } = await searchParams;

  return (
    <>
      <BillingTopbarSlot />
      <main className="flex-1 overflow-y-auto">
        <InvoiceDetailView
          invoiceId={invoiceId}
          role="issuer"
          initialTab={tab === "dispute" ? "dispute" : "details"}
        />
      </main>
    </>
  );
}
