import { ReactNode } from "react";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";

export default function MarketLayout({ children }: { children: ReactNode }) {
  // Marketing does not mount the booking chat dock.
  return <WorkspaceShell showBookingDock={false}>{children}</WorkspaceShell>;
}
