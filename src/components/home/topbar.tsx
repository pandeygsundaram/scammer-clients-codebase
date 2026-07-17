"use client";
import { type ReactNode } from "react";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useIsInProject } from "@/hooks/useIsInProject";
import { TopbarRightControls } from "./TopbarRightControls";

interface TopbarProps {
  user?: any;
  name?: string | null;
  /**
   * Optional content rendered on the LEFT side of the header.
   * Pages can inject page-specific context (project name + tabs, V2 badge, etc.).
   * Example: a script page passes <ScriptTabs ... /> here.
   */
  leftSlot?: ReactNode;
  /**
   * Optional content rendered on the RIGHT side, BEFORE the standardized
   * controls (FAQ/Msg/Notif/Profile/Logout). Use for context-specific actions
   * like a Cart button. Trial badge already lives here when applicable.
   */
  rightSlot?: ReactNode;
}

export default function Topbar({
  user,
  name,
  leftSlot,
  rightSlot,
}: TopbarProps) {
  const { selectedMovie } = useAuditionStore();
  // Movie can be stored either flat ({ title }) or nested ({ movie: { title } })
  // depending on which payload set it - match the resolution used elsewhere.
  const projectName =
    (selectedMovie as any)?.movie?.title || (selectedMovie as any)?.title;
  const inProject = useIsInProject();
  const showProject = inProject && !!projectName;

  return (
    <header className="sticky top-0 z-30 flex justify-between items-center gap-3 px-4 sm:px-6 h-14 bg-white border-b border-gray-100">
      {/* LEFT - persistent project header (V2 + movie name) + page-injected
          content. The header is rendered here (not in each page's slot) so it
          stays consistent across every movie menu and does NOT re-mount when
          switching menus - only the page-specific slot content swaps.
          `flex-1 min-w-0` lets this side yield space to the fixed right
          controls, and the tab strip scrolls horizontally rather than
          overlapping the controls when width is tight. */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {showProject && (
          <div className="flex items-center gap-3 shrink-0">
            <span className="bg-blue-50 text-blue-500 text-xs font-semibold px-2.5 py-1 rounded-full">
              V2
            </span>
            <span className="text-gray-900 font-semibold text-sm truncate max-w-[120px] lg:max-w-[200px]">
              {projectName}
            </span>
            <div className="h-5 w-px bg-gray-300" />
          </div>
        )}
        <div className="flex items-center flex-1 min-w-0 overflow-x-auto scrollbar-hide">
          {leftSlot}
        </div>
      </div>

      {/* RIGHT - page extras + standardized controls. `shrink-0` so the
          controls keep their size and the left side yields instead. */}
      <div className="flex items-center gap-2 shrink-0">
        {rightSlot}

        <TopbarRightControls fallbackName={name ?? undefined} />
      </div>
    </header>
  );
}
