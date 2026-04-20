"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  FileText,
  Calendar,
} from "lucide-react";
import { useState } from "react";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { ProjectCard } from "./ProjectCard";
import { ScriptsTable } from "./ScriptsTable";
import { BreakdownCard } from "./BreakdownCard";
import { EmptyTabState } from "./EmptyTabState";

export default function Workspace() {
  const projects = [
    {
      id: 1,
      title: "The Last Stand",
      type: "Feature Film",
      role: "Lead Actor",
      status: "in-production",
      progress: 65,
      director: "Christopher Nolan",
      production: "Warner Bros",
      startDate: "Jan 15, 2025",
      image:
        "https://images.unsplash.com/photo-1495562569060-2eec283d3391?w=400&h=250&fit=crop",
    },
    {
      id: 2,
      title: "Dark Waters",
      type: "TV Series",
      role: "Supporting Actor",
      status: "pre-production",
      progress: 25,
      director: "Denis Villeneuve",
      production: "Netflix",
      startDate: "Feb 1, 2025",
      image:
        "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=250&fit=crop",
    },
    {
      id: 3,
      title: "City Lights",
      type: "Short Film",
      role: "Lead Actor",
      status: "completed",
      progress: 100,
      director: "Greta Gerwig",
      production: "A24",
      startDate: "Nov 10, 2024",
      image:
        "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=250&fit=crop",
    },
    {
      id: 4,
      title: "Broken Silence",
      type: "Web Series",
      role: "Antagonist",
      status: "in-production",
      progress: 45,
      director: "Anurag Kashyap",
      production: "Amazon Prime Video",
      startDate: "Mar 5, 2025",
      image:
        "https://images.unsplash.com/photo-1502136969935-8d07106f8e29?w=400&h=250&fit=crop",
    },
    {
      id: 5,
      title: "Neon Streets",
      type: "Feature Film",
      role: "Supporting Actor",
      status: "pre-production",
      progress: 10,
      director: "Zoya Akhtar",
      production: "Excel Entertainment",
      startDate: "Apr 12, 2025",
      image:
        "https://images.unsplash.com/photo-1497032205916-ac775f0649ae?w=400&h=250&fit=crop",
    },
    {
      id: 6,
      title: "Echoes of Time",
      type: "OTT Film",
      role: "Lead Actor",
      status: "post-production",
      progress: 85,
      director: "Sriram Raghavan",
      production: "Disney+ Hotstar",
      startDate: "Dec 20, 2024",
      image:
        "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&h=250&fit=crop",
    },
    {
      id: 7,
      title: "Midnight Express",
      type: "TV Series",
      role: "Guest Appearance",
      status: "completed",
      progress: 100,
      director: "Vikramaditya Motwane",
      production: "Sony LIV",
      startDate: "Aug 18, 2024",
      image:
        "https://images.unsplash.com/photo-1517602302552-471fe67acf66?w=400&h=250&fit=crop",
    },
    {
      id: 8,
      title: "The Final Take",
      type: "Short Film",
      role: "Director",
      status: "in-production",
      progress: 55,
      director: "You",
      production: "Independent",
      startDate: "Jan 2, 2025",
      image:
        "https://images.unsplash.com/photo-1485095329183-d0797cdc5676?w=400&h=250&fit=crop",
    },
  ];

  const scripts = [
    {
      id: 1,
      title: "The Last Stand - Full Script",
      project: "The Last Stand",
      version: "v3.2",
      pages: 120,
      lastModified: "2 days ago",
      status: "latest",
    },
    {
      id: 2,
      title: "Dark Waters - Episode 1",
      project: "Dark Waters",
      version: "v2.1",
      pages: 45,
      lastModified: "1 week ago",
      status: "draft",
    },
    {
      id: 3,
      title: "City Lights - Final Draft",
      project: "City Lights",
      version: "v4.0",
      pages: 25,
      lastModified: "3 weeks ago",
      status: "final",
    },
  ];

  const breakdowns = [
    {
      id: 1,
      scene: "Scene 12 - Bank Heist",
      project: "The Last Stand",
      characters: ["John (Lead)", "Sarah (Supporting)"],
      location: "Downtown Bank",
      time: "Day 5, 2:00 PM",
      props: ["Guns", "Money bags", "Security cameras"],
      notes: "High-intensity action sequence",
    },
    {
      id: 2,
      scene: "Scene 3 - First Meeting",
      project: "Dark Waters",
      characters: ["Alex (Lead)", "Detective Brown"],
      location: "Police Station",
      time: "Day 2, 10:00 AM",
      props: ["Case files", "Coffee cups"],
      notes: "Dialogue-heavy scene",
    },
  ];

  const getScriptStatusColor = (status: string) => {
    switch (status) {
      case "latest":
        return "bg-[#DBEAFE] text-[#1E40AF]";
      case "draft":
        return "bg-[#FEF3C7] text-[#92400E]";
      case "final":
        return "bg-[#D1FAE5] text-[#065F46]";
      default:
        return "bg-[#F3F4F6] text-[#374151]";
    }
  };

  const MEMBER_NAMES = [
    "Aarav Mehta",
    "Riya Sharma",
    "Kabir Malhotra",
    "Ananya Rao",
    "Vikram Singh",
    "Neha Kapoor",
    "Arjun Verma",
    "Pooja Iyer",
    "Rahul Khanna",
    "Sneha Patil",
    "Kunal Desai",
    "Ishita Bose",
  ];

  const MEMBER_ROLES = [
    "Lead Actor",
    "Supporting Actor",
    "Assistant Director",
    "Casting Director",
    "Cinematographer",
    "Script Supervisor",
    "Production Manager",
    "Costume Designer",
    "Makeup Artist",
    "Editor",
  ];

  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="space-y-6 px-6 pb-10">
      <WorkspaceHeader 
        onSearchChange={setSearchQuery}
        onNewProjectClick={() => console.log("New Project Clicked")}
      />

      <Tabs defaultValue="projects" className="w-full">
        <TabsList className="w-full justify-start bg-transparent border-b border-zinc-200 rounded-none p-0 h-auto gap-8">
          <TabsTrigger
            value="projects"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-500 font-semibold text-[14px] px-0 py-3 data-[state=active]:shadow-none transition-all hover:text-zinc-800"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            All Film Project
          </TabsTrigger>
          <TabsTrigger
            value="scripts"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-500 font-semibold text-[14px] px-0 py-3 data-[state=active]:shadow-none transition-all hover:text-zinc-800"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Scripts
          </TabsTrigger>
          <TabsTrigger
            value="breakdowns"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-500 font-semibold text-[14px] px-0 py-3 data-[state=active]:shadow-none transition-all hover:text-zinc-800"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Breakdowns
          </TabsTrigger>
          <TabsTrigger
            value="budgets"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-500 font-semibold text-[14px] px-0 py-3 data-[state=active]:shadow-none transition-all hover:text-zinc-800"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Budgets
          </TabsTrigger>
          <TabsTrigger
            value="schedule"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:text-zinc-900 text-zinc-500 font-semibold text-[14px] px-0 py-3 data-[state=active]:shadow-none transition-all hover:text-zinc-800"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Schedule
          </TabsTrigger>
        </TabsList>

        <TabsContent value="projects" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {projects
              .filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((project) => (
                <ProjectCard 
                  key={project.id} 
                  project={project} 
                  memberNames={MEMBER_NAMES}
                  memberRoles={MEMBER_ROLES}
                />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="scripts" className="mt-6">
          <ScriptsTable 
            scripts={scripts.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()))} 
            getScriptStatusColor={getScriptStatusColor} 
          />
        </TabsContent>

        <TabsContent value="breakdowns" className="mt-6">
          <div className="space-y-4">
            {breakdowns
              .filter(b => b.scene.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((breakdown) => (
                <BreakdownCard key={breakdown.id} breakdown={breakdown} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="budgets" className="mt-6">
          <EmptyTabState 
            icon={FileText}
            title="No budgets created"
            description="Start tracking your project expenses and create detailed budgets for your productions."
            buttonText="Create Budget"
            variant="compact"
          />
        </TabsContent>

        <TabsContent value="schedule" className="mt-6">
          <EmptyTabState 
            icon={Calendar}
            title="Production Schedule"
            description="Your timeline is currently empty. Start by adding shooting days, casting calls, or production deadlines to keep your team aligned."
            buttonText="Create Event"
            showPlusIcon={true}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
