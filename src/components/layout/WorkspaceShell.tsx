import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/nav/Sidebar";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";
import { TopbarWithSlots } from "@/components/home/TopbarWithSlots";
import { BookingChatDock } from "@/components/booking/BookingChatDock";
import { ModuleAccessGuard } from "@/features/collaboration/ModuleAccessGuard";

export interface WorkspaceShellProps {
  children: ReactNode;
  /** Wrap content in the collaboration ModuleAccessGuard (producer). */
  guardModules?: boolean;
  /** Mount the booking chat dock (default true; marketing opts out). */
  showBookingDock?: boolean;
  /** Clip horizontal overflow on the content column (default true). */
  clipOverflowX?: boolean;
  /** Name passed to the topbar (cast-crew). */
  topbarName?: string;
  /** Optional wrapper class for the content area (cast-crew uses a padded grid). */
  contentClassName?: string;
}

/**
 * The single workspace shell for every stakeholder: sidebar + topbar + content
 * + booking dock. The Sidebar and the "/" dashboard already resolve their
 * contents by role, so the four route-group layouts are now thin wrappers over
 * this, differing only by the flags above.
 *
 * (The global Toaster lives in the root layout, so it is intentionally not
 * repeated here.)
 */
export function WorkspaceShell({
  children,
  guardModules = false,
  showBookingDock = true,
  clipOverflowX = true,
  topbarName,
  contentClassName,
}: WorkspaceShellProps) {
  let content: ReactNode = children;
  if (guardModules) content = <ModuleAccessGuard>{content}</ModuleAccessGuard>;
  if (contentClassName) content = <main className={contentClassName}>{content}</main>;

  return (
    <SidebarLayoutWrapper>
      {/* Category-driven Sidebar - a single component, role-resolved content. */}
      <Sidebar />
      <div
        className="flex-1 flex flex-col min-w-0 transition-all duration-300"
        style={clipOverflowX ? { overflowX: "clip" } : undefined}
      >
        {/* Shared topbar - only renders when a page opts in via useTopbarSlot. */}
        <TopbarWithSlots name={topbarName} />
        {content}
      </div>
      {/* Booking chat windows - mounted once so "Message" works on any route. */}
      {showBookingDock && <BookingChatDock />}
    </SidebarLayoutWrapper>
  );
}
