"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, CalendarDays, BarChart2 } from "lucide-react";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { useStripBoardStore, SAMPLE_SCENES } from "@/store/useStripBoardStore";
import ImportBreakdownDialog from "./ImportBreakdownDialog";

export default function StripBoardWelcome() {
  const router = useRouter();
  const { initBoard } = useStripBoardStore();
  const [showImport, setShowImport] = useState(false);

  function handleBlank() {
    initBoard(SAMPLE_SCENES);
    router.push("/schedule/strip-board/dashboard");
  }

  function handleImported() {
    router.push("/schedule/strip-board/dashboard");
  }

  return (
    <>
      <WelcomeScreen
        mainIcon={<LayoutGrid className="w-8 h-8 text-indigo-500" />}
        badgeText="Strip Board"
        title="Schedule Your Shoot"
        description="Sync your Script Breakdown to build a smart shooting schedule—or start fresh with a blank board and plan your shoot day by day."
        primaryButton={{
          label: "From Breakdown",
          onClick: () => setShowImport(true),
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          ),
        }}
        secondaryButton={{
          label: "Blank Schedule",
          onClick: handleBlank,
          icon: <CalendarDays className="w-5 h-5" />,
        }}
        illustrationSrc="/stripboard-illustration.svg"
        features={[
          {
            id: "drag-drop",
            title: "Drag & Drop Scenes",
            desc: "Rearrange scenes across shooting days with intuitive drag-and-drop controls.",
            icon: <LayoutGrid className="w-6 h-6" />,
          },
          {
            id: "day-planning",
            title: "Day-by-Day Planning",
            desc: "Assign dates, shifts, and scenes to each shoot day effortlessly.",
            icon: <CalendarDays className="w-6 h-6" />,
          },
          {
            id: "track-progress",
            title: "Track Progress",
            desc: "Monitor shot vs. pending scenes and keep production on schedule.",
            icon: <BarChart2 className="w-6 h-6" />,
          },
        ]}
      />
      <ImportBreakdownDialog
        open={showImport}
        onClose={() => setShowImport(false)}
        onImport={handleImported}
      />
    </>
  );
}
