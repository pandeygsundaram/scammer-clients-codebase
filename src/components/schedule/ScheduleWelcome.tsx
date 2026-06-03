"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Send, CheckCircle, FileText, PlayCircle, ListChecks } from "lucide-react";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import NewTimelineDialog from "./NewTimelineDialog";

export default function ScheduleWelcome() {
  const router = useRouter();
  const movieId = useSelectedMovieId();
  const { fetchTimelines, createTimeline, timelines, loading } = useScheduleStore();

  const [showDialog, setShowDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!movieId) { setChecked(true); return; }
    fetchTimelines(movieId).then(() => setChecked(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  useEffect(() => {
    if (checked && timelines.length > 0) router.replace("/schedule/dashboard");
  }, [checked, timelines.length, router]);

  async function handleCreate(name: string, type: "scripted" | "blank", color: string) {
    setCreating(true);
    try {
      await createTimeline(name, type === "scripted", movieId, color);
      setShowDialog(false);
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
        mainIcon={<img src="/icons/schedule-calendar.svg" alt="schedule" className="w-8 h-8" />}
        heroClassName="flex flex-col lg:flex-row flex-wrap items-center justify-start gap-12"
        featuresAlign="left"
        badgeText="Schedule"
        title="Schedule your Tasks"
        description="Create shooting schedules, call sheets, tasks and production timelines with ease."
        primaryButton={{
          label: "Scripted Schedule",
          onClick: () => setShowDialog(true),
          icon: <FileText className="w-4 h-4" />,
        }}
        secondaryButton={{
          label: "Tutorial",
          onClick: () => {},
          icon: <PlayCircle className="w-4 h-4" />,
        }}
        illustrationSrc="/schedule-illustration.svg"
        features={[
          { id: "manage-timelines", title: "Manage Timelines", desc: "Organize phases of production from script and shooting to release sequences efficiently.", icon: <ListChecks className="w-6 h-6" /> },
          { id: "create-callsheets", title: "Create Call Sheets", desc: "Prepare and distribute professional call sheets for cast and crew.", icon: <CalendarCheck className="w-6 h-6" /> },
          { id: "share-schedules", title: "Share Schedules", desc: "Send updates instantly to departments and collaborators.", icon: <Send className="w-6 h-6" /> },
          { id: "track-progress", title: "Track Progress", desc: "Monitor shoot timelines, scene completion, and production activity.", icon: <CheckCircle className="w-6 h-6" /> },
        ]}
      />

      <NewTimelineDialog
        open={showDialog}
        onClose={() => !creating && setShowDialog(false)}
        onCreate={handleCreate}
      />
    </>
  );
}
