"use client";

import React from "react";
import {
  ClipboardList,
  Users,
  CheckCircle,
  UserCheck,
  Calendar,
} from "lucide-react";
import StatCard from "./StatCard";

const DashboardStats = () => {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
      {/* Active Auditions */}
      <StatCard
        title="Active Auditions"
        value={5}
        subtitle="5 total auditions"
        icon={ClipboardList}
        iconColorClass="text-purple-600"
        iconBgClass="bg-purple-50"
      />

      {/* Applications */}
      <StatCard
        title="Applications"
        value={5}
        icon={Users}
        iconColorClass="text-green-600"
        iconBgClass="bg-green-50"
        trend={{
          value: "23%",
          label: "this week",
          direction: "up",
        }}
      />

      {/* Selected */}
      <StatCard
        title="Selected"
        value={0}
        subtitle="0.0% conversion"
        icon={CheckCircle}
        iconColorClass="text-blue-600"
        iconBgClass="bg-blue-50"
      />

      {/* Talent Pool */}
      <StatCard
        title="Talent Pool"
        value={5}
        subtitle="Cast & Crew database"
        icon={UserCheck}
        iconColorClass="text-indigo-600"
        iconBgClass="bg-indigo-50"
      />

      {/* Upcoming Auditions */}
      <StatCard
        title="Upcoming Auditions"
        value={3}
        subtitle="Next 7 days"
        icon={Calendar}
        iconColorClass="text-orange-600"
        iconBgClass="bg-orange-50"
      />
    </div>
  );
};

export default DashboardStats;
