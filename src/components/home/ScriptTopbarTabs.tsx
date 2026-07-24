"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useAuditionStore } from "@/store/useAuditionStore";
import { isProjectSetupComplete } from "@/hooks/useProjectSetupComplete";

type AuditionTopbarTab =
  | "dashboard"
  | "projectsetup"
  | "create"
  | "all"
  | "pipeline"
  | "talent"
  | "collaboration";

interface ScriptTopbarTabsProps {
  projectName?: string;
  pageName?: string;
  movieId?: string;
  scriptId?: string;
  mode?: "script" | "audition";
}

/**
 * Just the LEFT content of the producer Topbar when viewing a script/audition:
 * project name + a context tab strip. Designed to be passed into the shared
 * Topbar via the slot pattern (`useTopbarSlot({ left: <ScriptTopbarTabs ... /> })`).
 * Mounted inside the layout's single Topbar so no re-mount across SPA navigation.
 */
export function ScriptTopbarTabs({
  pageName,
  movieId,
  scriptId,
  mode = "script",
}: ScriptTopbarTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { selectedMovie } = useAuditionStore();

  // The audition tab strip stays hidden until project setup is complete; the
  // user is funnelled through the welcome screen -> Project Setup first.
  // Derived from the actual setup fields - the API's `is_completed` is
  // hardcoded to true server-side and can't be used to gate this.
  const setupComplete = isProjectSetupComplete(selectedMovie);

  const urlAuditionTab = searchParams.get("tab") as
    | "all"
    | "create"
    | "projectsetup"
    | "pipeline"
    | "talent"
    | "collaboration"
    | null;

  const activeAuditionTab: AuditionTopbarTab =
    mode !== "audition"
      ? "dashboard"
      : urlAuditionTab
        ? urlAuditionTab
        : "all";

  const isActive = (label?: string) => !!pageName && pageName === label;

  const setAuditionTab = (tab: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    if (tab !== "create") {
      params.delete("role_id");
      params.delete("details");
    }
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-1">
        {mode === "script" && (
          <>
            <Tab
              label="Screenwrite"
              icon="/script/write.svg"
              active={isActive("Screenwrite")}
              onClick={() =>
                scriptId && router.push(`/script/${scriptId}/write`)
              }
            />
            <Tab
              label="Docs"
              icon="/icons/finance.svg"
              active={isActive("Docs")}
              onClick={() =>
                scriptId && router.push(`/script/${scriptId}/docs`)
              }
            />
            <Tab
              label="Censor Script"
              icon="/icons/finance.svg"
              active={isActive("Censor Script")}
              onClick={() => movieId && router.push(`/censor/${movieId}`)}
            />
          </>
        )}

        {mode === "audition" && setupComplete && (
          <>
            <Tab
              label="Create Aud."
              active={activeAuditionTab === "create"}
              onClick={() => setAuditionTab("create")}
            />
            <Tab
              label="All Auditions"
              active={activeAuditionTab === "all"}
              onClick={() => setAuditionTab("all")}
            />
            <Tab
              label="Aud. Pipeline"
              active={activeAuditionTab === "pipeline"}
              onClick={() => setAuditionTab("pipeline")}
            />
            <Tab
              label="Proj. SetUp"
              active={activeAuditionTab === "projectsetup"}
              onClick={() => setAuditionTab("projectsetup")}
            />
            <Tab
              label="Talent DB"
              active={activeAuditionTab === "talent"}
              onClick={() => setAuditionTab("talent")}
            />
          </>
        )}
    </div>
  );
}

function Tab({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative group flex items-center gap-2 px-3 py-1 rounded-md cursor-pointer transition ${
        active
          ? "text-blue-600 bg-blue-100"
          : "text-gray-700 hover:bg-gray-50"
      }`}
    >
      {icon && <img src={icon} alt={label} className="w-4 h-4" />}
      <span className="relative text-sm font-medium">
        {label}
        <span className="pointer-events-none absolute left-0 -bottom-0.5 h-[2px] w-full origin-left scale-x-0 rounded-full bg-blue-500 transition-transform duration-300 ease-out group-hover:scale-x-100" />
      </span>
    </button>
  );
}
