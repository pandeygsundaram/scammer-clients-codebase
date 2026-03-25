"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/cast-crew/ui/tabs";
import {
  Film,
  FileText,
  Users,
  Search,
  Plus,
  MoreVertical,
  Clock,
  Calendar,
  Download,
  Eye,
} from "lucide-react";
import { useState } from "react";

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "in-production":
        return "bg-[#DBEAFE] text-[#1E40AF]";
      case "pre-production":
        return "bg-[#FEF3C7] text-[#92400E]";
      case "completed":
        return "bg-[#D1FAE5] text-[#065F46]";
      default:
        return "bg-[#F3F4F6] text-[#374151]";
    }
  };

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

  const [activeMembersProject, setActiveMembersProject] = useState<
    number | null
  >(null);

  return (
    <div className="space-y-6 px-6 pb-10">
      {/* Header with Search */}
      <div className="flex items-center justify-between bg-white px-6 py-5 border border-zinc-200 rounded-md shadow-sm">
        <div>
          <h2
            className="text-2xl font-bold text-zinc-900 tracking-tight mb-0.5"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            My Workspace
          </h2>
          <p
            className="text-[14px] text-zinc-500 font-medium"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Access all your film projects, scripts, and breakdowns
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              placeholder="Search workspace..."
              className="pl-9 w-64 border-zinc-200 rounded-md bg-white text-[13px] h-10 shadow-sm focus-visible:ring-1 focus-visible:ring-zinc-900 transition-all placeholder:text-zinc-400"
              style={{ fontFamily: "Poppins, sans-serif" }}
            />
          </div>
          <Button
            className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-md px-4 h-10 shadow-md transition-all"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            <Plus className="w-4 h-4 mr-2" />
            <span className="font-semibold text-[13px]">New Project</span>
          </Button>
        </div>
      </div>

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

        {/* Film Projects Tab */}
        <TabsContent value="projects" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {projects.map((project) => (
              // <Card
              //   key={project.id}
              //   className="border gap-0 border-zinc-200 rounded-md shadow-sm hover:shadow-md transition-all bg-white group cursor-pointer overflow-hidden"
              // >
              <Card
                key={project.id}
                className="relative border gap-0 border-zinc-200 rounded-md shadow-sm hover:shadow-md transition-all bg-white group cursor-pointer overflow-hidden"
              >
                {/* Image Section */}
                <div className="relative p-1.5 aspect-[1.6] w-full overflow-hidden rounded-t-md">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transform rounded-sm transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/10 to-transparent opacity-0 transition-opacity" />
                </div>

                {/* Content Section - Fixed Alignment */}
                <div className="p-3 pb-2">
                  <div className="space-y-1 mb-3">
                    <h3
                      className="text-[17px] font-bold text-zinc-900 leading-tight line-clamp-1"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      {project.title}
                    </h3>
                    <p
                      className="text-[13px] text-zinc-500 font-medium line-clamp-1"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      {project.production}
                    </p>
                    <div
                      className="text-[12px] text-zinc-400 font-medium flex items-center gap-1.5"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span>Today 07:19 AM</span>
                    </div>
                    <p
                      className="text-[13px] text-zinc-500 font-medium line-clamp-2"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      {project.role}
                    </p>
                  </div>

                  {/* Footer - Perfectly Aligned */}
                  <div className="flex items-center justify-between pt-3 border-t border-dashed border-zinc-500">
                    <div
                      className="flex -space-x-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMembersProject(project.id);
                      }}
                    >
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="group relative z-0 hover:z-10 w-8 h-8 rounded-full border-2 border-white bg-zinc-200 overflow-hidden shadow-sm
                   transition-all duration-300 ease-out
                   hover:-translate-y-0.5 hover:scale-105 hover:shadow-md"
                        >
                          <img
                            src={`https://i.pravatar.cc/150?u=${project.id}-${i}`}
                            alt="Member"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}

                      {/* +15 bubble */}
                      <div
                        className="group relative z-0 hover:z-10 w-8 h-8 rounded-full border-2 border-white
                 bg-linear-to-r from-blue-500/10 to-indigo-500/10
                 flex items-center justify-center text-[10px] font-bold text-blue-600
                 shadow-sm backdrop-blur-sm
                 transition-all duration-300 ease-out
                 hover:-translate-y-0.5 hover:scale-105 hover:shadow-md"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        15+
                      </div>
                    </div>

                    <div className="text-[11px] font-semibold text-zinc-500 bg-zinc-50/50 px-2 py-0.5 rounded-full">
                      2d ago
                    </div>
                  </div>
                </div>

                {activeMembersProject === project.id && (
                  <div
                    className="absolute inset-0 z-30 bg-white/90 backdrop-blur-sm flex flex-col"
                    onClick={() => setActiveMembersProject(null)}
                  >
                    {/* Header */}
                    <div
                      className="flex items-center justify-between px-4 py-3 border-b border-zinc-200"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h4 className="text-sm font-bold text-zinc-900">
                        Project Members
                      </h4>
                      <button
                        className="text-zinc-500 hover:text-zinc-900"
                        onClick={() => setActiveMembersProject(null)}
                      >
                        ✕
                      </button>
                    </div>

                    {/* List */}
                    <div
                      className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {Array.from({ length: 18 }).map((_, i) => {
                        const name = MEMBER_NAMES[i % MEMBER_NAMES.length];
                        const role =
                          MEMBER_ROLES[(i + project.id) % MEMBER_ROLES.length];

                        return (
                          <div
                            key={i}
                            className="flex items-center gap-3 p-2 rounded-md hover:bg-zinc-100 transition"
                          >
                            <img
                              src={`https://i.pravatar.cc/150?u=${project.id}-full-${i}`}
                              alt={name}
                              className="w-9 h-9 rounded-full object-cover"
                            />

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-zinc-900 truncate">
                                {name}
                              </p>
                              <p className="text-xs text-zinc-500 truncate">
                                {role}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Scripts Tab */}
        <TabsContent value="scripts" className="mt-6">
          <Card className="border border-zinc-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/50">
                    <th
                      className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Script Title
                    </th>
                    <th
                      className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Project
                    </th>
                    <th
                      className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Version
                    </th>
                    <th
                      className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Pages
                    </th>
                    <th
                      className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Status
                    </th>
                    <th
                      className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Last Modified
                    </th>
                    <th
                      className="px-6 py-4 text-right text-zinc-900 text-[13px]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {scripts.map((script) => (
                    <tr
                      key={script.id}
                      className="border-b border-zinc-100 hover:bg-zinc-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
                            <FileText className="w-4 h-4 text-blue-600" />
                          </div>
                          <span
                            className="text-zinc-900 text-[14px]"
                            style={{
                              fontFamily: "Poppins, sans-serif",
                              fontWeight: 500,
                            }}
                          >
                            {script.title}
                          </span>
                        </div>
                      </td>
                      <td
                        className="px-6 py-4 text-zinc-500 text-[13px]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        {script.project}
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          variant="outline"
                          className="border-zinc-200 text-zinc-500 bg-white"
                          style={{ fontFamily: "Poppins, sans-serif" }}
                        >
                          {script.version}
                        </Badge>
                      </td>
                      <td
                        className="px-6 py-4 text-zinc-500 text-[13px]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        {script.pages}
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          className={getScriptStatusColor(script.status)}
                          style={{ fontFamily: "Poppins, sans-serif" }}
                        >
                          {script.status.charAt(0).toUpperCase() +
                            script.status.slice(1)}
                        </Badge>
                      </td>
                      <td
                        className="px-6 py-4 text-zinc-500 text-[13px]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        {script.lastModified}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            className="w-8 h-8 p-0 hover:bg-blue-50 text-zinc-400 hover:text-blue-600 rounded-lg"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            className="w-8 h-8 p-0 hover:bg-blue-50 text-zinc-400 hover:text-blue-600 rounded-lg"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* Breakdowns Tab */}
        <TabsContent value="breakdowns" className="mt-6">
          <div className="space-y-4">
            {breakdowns.map((breakdown) => (
              <Card
                key={breakdown.id}
                className="
    border border-zinc-200/80 
    rounded-md 
    bg-white 
    p-5 
    shadow-sm 
    transition-all 
    hover:shadow-md 
    hover:border-zinc-300
  "
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="space-y-0.5">
                    <h3
                      className="text-zinc-900 text-[16px] font-semibold"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      {breakdown.scene}
                    </h3>
                    <p
                      className="text-zinc-500 text-[12.5px]"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      {breakdown.project}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    className="
        h-8 w-8 p-0 
        rounded-sm 
        hover:bg-zinc-100 
        focus-visible:ring-1
      "
                  >
                    <MoreVertical className="w-4 h-4 text-zinc-500" />
                  </Button>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {/* Characters */}
                  <div>
                    <div
                      className="text-zinc-900 mb-2 text-[12.5px] font-medium"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      Characters
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {breakdown.characters.map((character, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="
              rounded-sm 
              border-zinc-200 
              bg-zinc-50 
              text-zinc-600 
              text-[12px]
            "
                          style={{ fontFamily: "Poppins, sans-serif" }}
                        >
                          {character}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Location & Time */}
                  <div>
                    <div
                      className="text-zinc-900 mb-2 text-[12.5px] font-medium"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      Location & Time
                    </div>

                    <div className="space-y-1.5">
                      <div
                        className="flex items-center gap-2 text-zinc-500 text-[12.5px]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        <Users className="w-3.5 h-3.5 text-zinc-400" />
                        {breakdown.location}
                      </div>

                      <div
                        className="flex items-center gap-2 text-zinc-500 text-[12.5px]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        {breakdown.time}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Props */}
                <div className="mb-4">
                  <div
                    className="text-zinc-900 mb-2 text-[12.5px] font-medium"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    Props Required
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {breakdown.props.map((prop, index) => (
                      <Badge
                        key={index}
                        className="
            rounded-sm 
            bg-blue-50 
            text-blue-700 
            text-[12px]
            hover:bg-blue-100
          "
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        {prop}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="rounded-sm border border-zinc-200/70 bg-zinc-50 p-3">
                  <div
                    className="text-zinc-900 mb-1 text-[12.5px] font-medium"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    Notes
                  </div>
                  <p
                    className="text-zinc-500 text-[12.5px] leading-relaxed"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {breakdown.notes}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Budgets Tab */}
        <TabsContent value="budgets" className="mt-6">
          <Card className="p-12 flex flex-col items-center justify-center border border-zinc-200 border-dashed rounded-3xl bg-zinc-50/30">
            <div className="w-12 h-12 rounded-full bg-white border border-zinc-100 flex items-center justify-center mb-3 shadow-sm">
              <FileText className="w-5 h-5 text-zinc-400" />
            </div>
            <h3
              className="text-[16px] font-bold text-zinc-900 mb-1"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              No budgets created
            </h3>
            <p
              className="text-zinc-500 text-[13px] mb-5 text-center max-w-xs leading-relaxed"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Start tracking your project expenses and create detailed budgets
              for your productions.
            </p>
            <Button
              className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-md px-5 h-9 text-[12px] font-semibold"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Create Budget
            </Button>
          </Card>
        </TabsContent>

        {/* Schedule Tab */}
        <TabsContent value="schedule" className="mt-6">
          <Card className="py-20 px-6 flex flex-col items-center justify-center border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50/30 hover:bg-zinc-50/50 transition-colors group">
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center shadow-sm relative z-10">
                <Calendar className="w-8 h-8 text-zinc-400 group-hover:text-zinc-600 transition-colors" />
              </div>
              <div className="absolute inset-0 bg-zinc-200/50 rounded-2xl rotate-6 scale-95 z-0 transform transition-transform group-hover:rotate-12"></div>
            </div>
            <h3
              className="text-[18px] font-bold text-zinc-900 mb-2"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Production Schedule
            </h3>
            <p
              className="text-zinc-500 text-[14px] mb-8 text-center max-w-sm leading-snug"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Your timeline is currently empty. Start by adding shooting days,
              casting calls, or production deadlines to keep your team aligned.
            </p>
            <Button
              className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-md px-6 h-11 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <Plus className="w-4 h-4 mr-2" />
              <span className="font-semibold text-[14px]">Create Event</span>
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
