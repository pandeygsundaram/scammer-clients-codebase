import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { FinancialsView } from "@/features/rental/billingsAndInvoices/components/FinancialsView";
import { BillingTopbarSlot } from "./BillingTopbarSlot";

export default async function ProducerBillingPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <>
      <BillingTopbarSlot />
      <main className="flex-1 p-6">
        <FinancialsView role="issuer" />
      </main>
    </>
  );
}
