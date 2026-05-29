import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import BudgetDashboard from "@/components/budget/BudgetDashboard";

export default async function BudgetDashboardPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  return <BudgetDashboard />;
}
