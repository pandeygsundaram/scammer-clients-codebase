import { ReactNode } from "react";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";

export default function ProducerLayout({ children }: { children: ReactNode }) {
  // Producer routes gate content behind the collaboration ModuleAccessGuard.
  return <WorkspaceShell guardModules>{children}</WorkspaceShell>;
}
