"use client";
import { useRouter } from "next/navigation";
import { CalendarCheck, Send, CheckCircle } from "lucide-react";
import WelcomeScreen from "@/components/shared/WelcomeScreen";

export default function ScheduleWelcome() {
  const router = useRouter();

  return (
    <WelcomeScreen
      mainIcon={
        <img src="/icons/schedule-calendar.svg" alt="schedule" className="w-8 h-8" />
      }
      heroClassName="flex flex-col lg:flex-row flex-wrap items-center justify-start gap-12"
      featuresAlign="left"
      badgeText="Schedule"
      title="Schedule your Tasks"
      description="Schedule tasks and instantly send call sheets to your crew via email or message—keeping everyone informed and on time for the shoot."
      primaryButton={{
        label: "Scripted Schedule",
        onClick: () => router.push("/schedule/scripted"),
      }}
      secondaryButton={{
        label: "Blank Schedule",
        onClick: () => router.push("/schedule/blank"),
      }}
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
  );
}
