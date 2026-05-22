import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import BudgetWelcome from "@/components/budget/BudgetWelcome";
import { BudgetTopbarSlot } from "./BudgetTopbarSlot";

export default async function BudgetPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <>
      <BudgetTopbarSlot projectName="Project Name" version="V2" />
      <main className="flex-1 p-6">
        <BudgetWelcome />
      </main>
    </>
  );
}
