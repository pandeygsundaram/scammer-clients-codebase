"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Send, CheckCircle, FileText, PlayCircle, ListChecks } from "lucide-react";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";

export default function ScheduleWelcome() {
  const router = useRouter();
  const movieId = useSelectedMovieId();
  const { fetchTimelines, createTimeline, timelines, loading } = useScheduleStore();

  const [showScriptedDialog, setShowScriptedDialog] = useState(false);
  const [timelineName, setTimelineName] = useState("");
  const [creating, setCreating] = useState(false);
  // Track whether we've finished the initial timeline check
  const [checked, setChecked] = useState(false);

  // On mount: fetch timelines for this movie.
  // If any already exist, send the user straight to the dashboard.
  useEffect(() => {
    if (!movieId) {
      setChecked(true);
      return;
    }
    fetchTimelines(movieId).then(() => {
      setChecked(true);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  // Separate effect: once checked, redirect if timelines exist
  useEffect(() => {
    if (checked && timelines.length > 0) {
      router.replace("/schedule/dashboard");
    }
  }, [checked, timelines.length, router]);

  async function handleCreateScripted() {
    if (!timelineName.trim()) return;
    setCreating(true);
    try {
      await createTimeline(timelineName.trim(), true, movieId);
      setShowScriptedDialog(false);
      setTimelineName("");
      router.push("/schedule/dashboard");
    } finally {
      setCreating(false);
    }
  }

  if (!checked || loading) return (
    <div className="flex flex-1 items-center justify-center h-full">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading your schedule...</p>
      </div>
    </div>
  );

  if (timelines.length > 0) return null;

  return (
    <>
      <WelcomeScreen
        mainIcon={
          <img src="/icons/schedule-calendar.svg" alt="schedule" className="w-8 h-8" />
        }
        heroClassName="flex flex-col lg:flex-row flex-wrap items-center justify-start gap-12"
        featuresAlign="left"
        badgeText="Schedule"
        title="Schedule your Tasks"
        description="Create shooting schedules, call sheets, tasks and production timelines with ease."
        primaryButton={{
          label: "Scripted Schedule",
          onClick: () => setShowScriptedDialog(true),
          icon: <FileText className="w-4 h-4" />,
        }}
        secondaryButton={{
          label: "Tutorial",
          onClick: () => {},
          icon: <PlayCircle className="w-4 h-4" />,
        }}
        illustrationSrc="/schedule-illustration.svg"
        features={[
          {
            id: "manage-timelines",
            title: "Manage Timelines",
            desc: "Organize phases of production from script and shooting to release sequences efficiently.",
            icon: <ListChecks className="w-6 h-6" />,
          },
          {
            id: "create-callsheets",
            title: "Create Call Sheets",
            desc: "Prepare and distribute professional call sheets for cast and crew.",
            icon: <CalendarCheck className="w-6 h-6" />,
          },
          {
            id: "share-schedules",
            title: "Share Schedules",
            desc: "Send updates instantly to departments and collaborators.",
            icon: <Send className="w-6 h-6" />,
          },
          {
            id: "track-progress",
            title: "Track Progress",
            desc: "Monitor shoot timelines, scene completion, and production activity.",
            icon: <CheckCircle className="w-6 h-6" />,
          },
        ]}
      />

      {/* Scripted schedule naming dialog */}
      <Dialog open={showScriptedDialog} onOpenChange={(v) => !v && setShowScriptedDialog(false)}>
        <DialogContent className="max-w-sm p-8 rounded-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-6 bg-blue-500 rounded-full" />
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Scripted Schedule Timeline Name
            </DialogTitle>
          </div>

          <input
            type="text"
            value={timelineName}
            onChange={(e) => setTimelineName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateScripted()}
            placeholder="Give a Film name to your Timeline"
            className="w-full px-4 py-3 border border-orange-300 rounded-xl text-sm outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition placeholder:text-gray-300 mb-6"
            autoFocus
          />

          <button
            onClick={handleCreateScripted}
            disabled={!timelineName.trim() || creating}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-200 text-white font-semibold py-3 rounded-xl transition cursor-pointer"
          >
            {creating ? "Creating..." : "Create Schedule Timeline"}
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
