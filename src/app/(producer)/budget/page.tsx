import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import BudgetTopbar from "@/components/budget/BudgetTopbar";
import BudgetWelcome from "@/components/budget/BudgetWelcome";

export default async function BudgetPage() {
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
      <main className="flex-1 p-6">
        <BudgetWelcome />
      </main>
    </>
  );
}
