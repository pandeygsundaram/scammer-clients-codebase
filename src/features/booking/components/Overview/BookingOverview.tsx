"use client";

import { CalendarCheck, AlignLeft, Send, FileText, PlayCircle, CalendarClock, PackageCheck } from "lucide-react";

import WelcomeScreen from "@/components/shared/WelcomeScreen";

/**
 * Landing view of the producer Booking & Call Sheets feature ("All Booking"
 * tab). A first-time producer sees this welcome screen; it mirrors the shared
 * WelcomeScreen layout used across the app (Breakdown, Schedule, …) - hero on
 * the left, illustration on the right, feature row beneath.
 */
export default function BookingOverview({ onStart }: { onStart?: () => void }) {
  return (
    <div className="p-6">
      <WelcomeScreen
        mainIcon={<AlignLeft className="h-7 w-7 text-blue-500" />}
        badgeText="Booking & Call Sheet"
        title="Plan your shoot days"
        description="Create professional call sheets and manage cast, crew, rental and marketing bookings - all in one place."
        illustrationSrc="/icons/booking-welcome.png"
        primaryButton={{
          // Enters the Orders & Bookings board where the producer creates bookings.
          label: "Book now",
          onClick: () => onStart?.(),
          icon: <FileText className="h-4 w-4" />,
        }}
        secondaryButton={{
          label: "Tutorial",
          onClick: () => {},
          icon: <PlayCircle className="h-4 w-4" />,
        }}
        featuresAlign="left"
        features={[
          { id: "call-sheets", title: "Daily Call Sheets", desc: "Scenes, locations, per-department call times, contacts and weather in one document.", icon: <CalendarCheck className="h-6 w-6" /> },
          { id: "bookings", title: "Manage Bookings", desc: "Reserve cast, crew, locations and equipment with a clear confirmation status.", icon: <PackageCheck className="h-6 w-6" /> },
          { id: "share", title: "Share Instantly", desc: "Publish and send call sheets to every department and collaborator.", icon: <Send className="h-6 w-6" /> },
          { id: "schedule", title: "Tied to Schedule", desc: "Derive shoot days and scenes from your production schedule.", icon: <CalendarClock className="h-6 w-6" /> },
        ]}
      />
    </div>
  );
}
