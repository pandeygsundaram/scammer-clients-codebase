"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Send, CheckCircle } from "lucide-react";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useAuditionStore } from "@/store/useAuditionStore";

export default function ScheduleWelcome() {
  const router = useRouter();
  const { addTimeline } = useScheduleStore();
  const { selectedMovie } = useAuditionStore();
  const [showScriptedDialog, setShowScriptedDialog] = useState(false);
  const [timelineName, setTimelineName] = useState("");

  async function handleCreateScripted() {
    if (!timelineName.trim()) return;
    if (!selectedMovie?.id) {
      alert("Please select a project from the Movies page first.");
      return;
    }
    await addTimeline(timelineName.trim(), "scripted", selectedMovie.id);
    setShowScriptedDialog(false);
    setTimelineName("");
    router.push("/schedule/dashboard");
  }

  async function handleBlank() {
    if (!selectedMovie?.id) {
      alert("Please select a project from the Movies page first.");
      return;
    }
    await addTimeline("Main Shoot", "blank", selectedMovie.id);
    router.push("/schedule/dashboard");
  }

  return (
    <>
      <WelcomeScreen
        mainIcon={<img src="/icons/schedule-calendar.svg" alt="schedule" className="w-8 h-8" />}
        heroClassName="flex flex-col lg:flex-row flex-wrap items-center justify-start gap-12"
        featuresAlign="left"
        badgeText="Schedule"
        title="Schedule your Tasks"
        description="Schedule tasks and instantly send call sheets to your crew via email or message—keeping everyone informed and on time for the shoot."
        primaryButton={{ label: "Scripted Schedule", onClick: () => setShowScriptedDialog(true) }}
        secondaryButton={{ label: "Blank Schedule", onClick: handleBlank }}
        illustrationSrc="/schedule-illustration.svg"
        features={[
          {
            id: "create-callsheets",
            title: "Create Call Sheets",
            desc: "Select and customise your call sheets",
            icon: <CalendarCheck className="w-6 h-6" />,
          },
          {
            id: "send-schedules",
            title: "Send schedules",
            desc: "Collaborate effortlessly. Share list via links or secured PDFs.",
            icon: <Send className="w-6 h-6" />,
          },
          {
            id: "track-schedules",
            title: "Track schedules",
            desc: "Monitor delivery progress, views, and crew confirmations effortlessly.",
            icon: <CheckCircle className="w-6 h-6" />,
          },
        ]}
      />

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
            disabled={!timelineName.trim()}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-200 text-white font-semibold py-3 rounded-xl transition cursor-pointer"
          >
            Create Schedule Timeline
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
