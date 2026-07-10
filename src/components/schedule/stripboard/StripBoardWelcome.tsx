"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, CalendarDays, BarChart2, PlayCircle, Send } from "lucide-react";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import ImportBreakdownDialog, { getOrCreateEventId } from "./ImportBreakdownDialog";
import StripboardCreatingAnimation from "./StripboardCreatingAnimation";
import toast from "react-hot-toast";

export default function StripBoardWelcome() {
  const router = useRouter();
  const movieId = useSelectedMovieId();

  const { fetchStripboards, alreadyPublished, stripboardMasters, createStripboard, loading } = useStripBoardStore();
  const [showCreate, setShowCreate] = useState(false);
  const [createMode, setCreateMode] = useState<"breakdown" | "blank">("blank");
  const [checked, setChecked] = useState(false);
  const [autoCreating, setAutoCreating] = useState(false);
  // Tracks which movie the auto-create attempt was for, so switching movies
  // (without unmounting) doesn't leave the guard permanently tripped.
  const autoCreateStartedForMovie = useRef<string | null>(null);

  useEffect(() => {
    if (!movieId) { setChecked(true); return; }
    fetchStripboards(movieId).then(() => setChecked(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  // Backend already marks this movie as published, but no master stripboard record exists yet
  // (fresh `data: []`) — create one silently (no onboarding shown) then drop straight into the dashboard.
  useEffect(() => {
    if (!checked || !movieId || !alreadyPublished) return;
    if (stripboardMasters.length > 0 || showCreate || autoCreateStartedForMovie.current === movieId) return;
    autoCreateStartedForMovie.current = movieId;
    setAutoCreating(true);
    (async () => {
      try {
        const eventId = await getOrCreateEventId(movieId);
        if (!eventId) throw new Error("Could not resolve an event for this movie");
        await createStripboard(eventId, []);
        router.replace("/schedule/strip-board/dashboard");
      } catch {
        toast.error("Couldn't create stripboard. Please try again.");
        setAutoCreating(false);
        autoCreateStartedForMovie.current = null;
      }
    })();
  }, [checked, alreadyPublished, stripboardMasters.length, showCreate, movieId, router, createStripboard]);

  // Redirect to dashboard once the stripboard has been published and a master already exists —
  // but not while the create dialog is open.
  useEffect(() => {
    if (checked && alreadyPublished && stripboardMasters.length > 0 && !showCreate) {
      router.replace("/schedule/strip-board/dashboard");
    }
  }, [checked, alreadyPublished, stripboardMasters.length, showCreate, router]);

  function openCreate(mode: "breakdown" | "blank") {
    setCreateMode(mode);
    setShowCreate(true);
  }

  function handleCreated() {
    router.push("/schedule/strip-board/dashboard");
  }

  // Always render ImportBreakdownDialog in the same tree position so it never remounts
  // while the flow is running. Conditional content goes ABOVE it.
  const isLoading = !checked || loading;
  const hasBoard = checked && alreadyPublished;

  return (
    <>
      {autoCreating ? (
        <div className="flex flex-1 items-center justify-center h-full">
          <div className="w-[512px] max-w-full h-[420px] rounded-3xl bg-white shadow-[0px_20px_50px_rgba(0,0,0,0.1)] overflow-hidden">
            <StripboardCreatingAnimation />
          </div>
        </div>
      ) : isLoading ? (
        <div className="flex flex-1 items-center justify-center h-full">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
            <p className="text-sm text-gray-400 font-medium">Loading stripboard...</p>
          </div>
        </div>
      ) : hasBoard ? null : (
        <WelcomeScreen
          mainIcon={<LayoutGrid className="w-8 h-8 text-indigo-500" />}
          badgeText="Strip Board"
          title="Schedule Your Shoot"
          description="Organize scenes, shooting days, and production timelines while keeping every department aligned. Sync your Script Breakdown."
          featuresAlign="left"
          primaryButton={{
            label: "Sync from Breakdown",
            onClick: () => openCreate("breakdown"),
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            ),
          }}
          secondaryButton={{
            label: "Tutorial",
            onClick: () => {},
            icon: <PlayCircle className="w-5 h-5" />,
          }}
          illustrationSrc="/welcome-stripboard.svg"
          features={[
            {
              id: "drag-drop",
              title: "Drag & Drop Scenes",
              desc: "Rearrange scenes across shooting days with simple drag-and-drop scheduling.",
              icon: <LayoutGrid className="w-6 h-6" />,
            },
            {
              id: "day-planning",
              title: "Day by Day Planning",
              desc: "Assign shoot dates, shifts, locations, and scenes for each production day.",
              icon: <CalendarDays className="w-6 h-6" />,
            },
            {
              id: "share-callsheets",
              title: "Share Call Sheets",
              desc: "Instantly notify cast and crew with call sheets, reminders, and attendance status updates.",
              icon: <Send className="w-6 h-6" />,
            },
            {
              id: "track-progress",
              title: "Track Progress",
              desc: "Monitor completed, pending, and delayed scenes to keep production on schedule.",
              icon: <BarChart2 className="w-6 h-6" />,
            },
          ]}
        />
      )}

      {/* Always at the same tree position — never remounts during the create flow */}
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
