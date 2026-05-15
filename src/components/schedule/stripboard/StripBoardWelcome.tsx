"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, CalendarDays, BarChart2 } from "lucide-react";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import ImportBreakdownDialog from "./ImportBreakdownDialog";

export default function StripBoardWelcome() {
  const router = useRouter();
  const { selectedMovie } = useAuditionStore();
  const movieId = (selectedMovie as any)?.movie?.id ?? (selectedMovie as any)?.id ?? "";

  const { fetchStripboards, stripboardMasters, loading, hasBoard } = useStripBoardStore();
  const [showCreate, setShowCreate] = useState(false);
  const [createMode, setCreateMode] = useState<"breakdown" | "blank">("blank");
  const [checked, setChecked] = useState(false);

  // On mount: check if a stripboard already exists for this movie
  useEffect(() => {
    if (!movieId) { setChecked(true); return; }
    fetchStripboards(movieId).then(() => setChecked(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  // Redirect to dashboard once we confirm a stripboard exists
  useEffect(() => {
    if (checked && stripboardMasters.length > 0) {
      router.replace("/schedule/strip-board/dashboard");
    }
  }, [checked, stripboardMasters.length, router]);

  function openCreate(mode: "breakdown" | "blank") {
    setCreateMode(mode);
    setShowCreate(true);
  }

  function handleCreated() {
    router.push("/schedule/strip-board/dashboard");
  }

  if (!checked || loading) return (
    <div className="flex flex-1 items-center justify-center h-full">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading stripboard...</p>
      </div>
    </div>
  );

  if (stripboardMasters.length > 0) return null;

  return (
    <>
      <WelcomeScreen
        mainIcon={<LayoutGrid className="w-8 h-8 text-indigo-500" />}
        badgeText="Strip Board"
        title="Schedule Your Shoot"
        description="Sync your Script Breakdown to build a smart shooting schedule—or start fresh with a blank board and plan your shoot day by day."
        primaryButton={{
          label: "From Breakdown",
          onClick: () => openCreate("breakdown"),
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          ),
        }}
        secondaryButton={{
          label: "Blank Schedule",
          onClick: () => openCreate("blank"),
          icon: <CalendarDays className="w-5 h-5" />,
        }}
        illustrationSrc="/welcome-stripboard.svg"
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
        open={showCreate}
        mode={createMode}
        movieId={movieId}
        onClose={() => setShowCreate(false)}
        onCreated={handleCreated}
      />
    </>
  );
}
