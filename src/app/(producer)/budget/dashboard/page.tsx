import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import BudgetTopbar from "@/components/budget/BudgetTopbar";
import BudgetDashboard from "@/components/budget/BudgetDashboard";

export default async function BudgetDashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

  return (
    <>
      <BudgetTopbar
        name={user.name ?? "Sam"}
        projectName="Project Name"
        version="V2"
        notificationCount={6}
      />
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <BudgetDashboard />
      </main>
    </>
  );
}
