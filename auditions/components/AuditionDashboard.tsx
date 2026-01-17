"use client";

import { DashboardListCard } from "@/shared/components/ListCard";
import { Eye } from "lucide-react";
import React from "react";
import DashboardStats from "./DashboardStats";

export default function AuditionDashboard() {
  return (
    <div className="space-y-8">
      <DashboardStats />
      <div className="flex gap-6">
        <DashboardListCard
          title="Recent Applications"
          className="w-96"
          subtitle="Latest submissions"
          onViewAll={() => console.log("view all applications")}
          items={[
            {
              id: "1",
              avatarUrl: "/avatar1.jpg",
              title: "Michael Thompson",
              subtitle: "Captain Marcus Stone",
              badges: [{ label: "Shortlisted" }],
              rightMeta: {
                type: "date",
                value: "12/11/2024",
              },
              actionIcon: Eye,
            },
            {
              id: "2",
              avatarUrl: "/avatar2.jpg",
              title: "David Chen",
              subtitle: "Captain Marcus Stone",
              badges: [{ label: "Audition Scheduled" }],
              rightMeta: {
                type: "date",
                value: "12/12/2024",
              },
              actionIcon: Eye,
            },
          ]}
        />

        <DashboardListCard
          title="Active Auditions"
          subtitle="Currently published roles"
          className="w-96"
          onViewAll={() => console.log("view all auditions")}
          items={[
            {
              id: "1",
              title: "Captain Marcus Stone",
              subtitle: "The Last Horizon",
              badges: [
                { label: "Lead" },
                { label: "Offline", variant: "warning" },
              ],
              rightMeta: {
                type: "count",
                value: 47,
                label: "applicants",
              },
            },
            {
              id: "2",
              title: "Dr. Elena Vasquez",
              subtitle: "The Last Horizon",
              badges: [
                { label: "Supporting" },
                { label: "Online", variant: "success" },
              ],
              rightMeta: {
                type: "count",
                value: 63,
                label: "applicants",
              },
            },
          ]}
        />
      </div>

      <DashboardListCard
        title="Upcoming Audition Schedule"
        subtitle="Next 7 days"
        items={[
          {
            id: "1",
            itemType: "schedule",
            day: "15",
            month: "JAN",
            title: "Captain Marcus Stone",
            subtitle: "The Last Horizon",
            modeBadge: { label: "Offline" },
            location: "Los Angeles Studio A",
          },
          {
            id: "2",
            itemType: "schedule",
            day: "18",
            month: "JAN",
            title: "Dr. Elena Vasquez",
            subtitle: "The Last Horizon",
            modeBadge: { label: "Online", variant: "success" },
            location: "Virtual Audition via Zoom",
          },
          {
            id: "3",
            itemType: "schedule",
            day: "20",
            month: "JAN",
            title: "Alex Rivera",
            subtitle: "City Lights",
            modeBadge: { label: "Offline" },
            location: "New York Studio",
          },
        ]}
      />
    </div>
  );
}
