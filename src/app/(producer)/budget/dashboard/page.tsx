import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import BudgetDashboard from "@/components/budget/BudgetDashboard";
import { BudgetTopbarSlot } from "../BudgetTopbarSlot";

export default async function BudgetDashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <>
      <BudgetTopbarSlot projectName="Project Name" version="V2" />
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <BudgetDashboard />
      </main>
    </>
  );
}
