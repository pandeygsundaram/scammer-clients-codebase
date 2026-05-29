import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { BudgetTopbarSlot } from "../BudgetTopbarSlot";
import { BudgetWorkspaceShell } from "./BudgetWorkspaceShell";

/**
 * Layout shared by every Budget surface that should render the persistent
 * sidebar (dashboard + marketing media pages). Kept out of /budget/page.tsx
 * via the (workspace) route group so the welcome page stays sidebar-free.
 *
 * URL impact: none — (workspace) is a Next.js route group, so child paths
 * like /budget/dashboard and /budget/marketing/print-media/newspaper keep
 * the same URLs they had before this restructure.
 */
export default async function BudgetWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");

  return (
    <>
      <BudgetTopbarSlot projectName="Project Name" version="V2" />
      <BudgetWorkspaceShell>{children}</BudgetWorkspaceShell>
    </>
  );
}
