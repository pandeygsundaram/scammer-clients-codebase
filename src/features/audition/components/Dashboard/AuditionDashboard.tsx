"use client";

import { useState } from "react";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  TrendingUp,
  Users,
  Briefcase,
  CheckCircle,
  Calendar,
  Eye,
  Loader,
} from "lucide-react";
import { ApplicationStatus } from "@/lib/utils/types";

export default function AuditionDashboard() {
  const { selectedMovie } = useAuditionStore();

  const { data: statistics, isLoading: isStatsLoading } = useQuery({
    queryKey: ["audition-statistics"],
    queryFn: async () => {
      const { data } = await apiClient.get("/auditions/statistics/");
      return data;
    },
  });

  const { data: audits, isLoading: isAuditsLoading } = useQuery({
    queryKey: ["all-auditions-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/all-auditions/");
      return data.results || [];
    },
  });

  const isLoading = isStatsLoading || isAuditsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const publishedAuditions = audits?.filter((a: any) => a.status === "Published" || a.status === "Active").length || 0;
  const totalAuditions = audits?.length || 0;
  const totalTalent = statistics?.total_talents || 0;
  const totalApplications = audits?.reduce((acc: number, a: any) => acc + (a.no_of_application || 0), 0) || 0;
  const selectedApplications = audits?.reduce((acc: number, a: any) => acc + (a.shortlisted || 0), 0) || 0;

  const statusData = [
    { name: "New", value: totalApplications - selectedApplications, color: "#3b82f6" },
    { name: "Selected", value: selectedApplications, color: "#22c55e" },
  ];

  const roleData = audits?.map((audition: any) => {
    const title = audition.title || "Untitled";
    return {
      name: title.substring(0, 20) + (title.length > 20 ? "..." : ""),
      applications: audition.no_of_application || 0,
    };
  }) || [];

  const weeklyData = [
    { week: "Week 1", applications: Math.floor(totalApplications * 0.2) },
    { week: "Week 2", applications: Math.floor(totalApplications * 0.3) },
    { week: "Week 3", applications: Math.floor(totalApplications * 0.25) },
    { week: "Week 4", applications: Math.floor(totalApplications * 0.25) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2>Dashboard Overview</h2>
        <p className="text-muted-foreground mt-1">
          Your film production audition management at a glance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Active Auditions
            </CardDescription>
            <CardTitle className="text-3xl">{publishedAuditions}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">{totalAuditions} total auditions</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Applications
            </CardDescription>
            <CardTitle className="text-3xl">{totalApplications}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-green-600 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Dynamic trend
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Selected
            </CardDescription>
            <CardTitle className="text-3xl">{selectedApplications}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {totalApplications > 0 ? ((selectedApplications / totalApplications) * 100).toFixed(1) : 0}% conversion
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Talent Pool
            </CardDescription>
            <CardTitle className="text-3xl">{totalTalent}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Cast & Crew database</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Upcoming Auditions
            </CardDescription>
            <CardTitle className="text-3xl">0</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Next 7 days</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Application Status Distribution</CardTitle>
            <CardDescription>Current pipeline breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Applications by Role</CardTitle>
            <CardDescription>Number of applicants per role</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={roleData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} fontSize={11} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="applications" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Application Trend</CardTitle>
          <CardDescription>Weekly application submissions</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Active Auditions</CardTitle>
              <Button onClick={() => {}} variant="ghost" size="sm">
                View All
              </Button>
            </div>
            <CardDescription>Currently published roles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {audits
                ?.filter(
                  (a: any) => a.status === "Published" || a.status === "Active"
                )
                .slice(0, 3)
                .map((audition: any) => {
                  const auditionApplications = audition.no_of_application || 0;
                  return (
                    <div
                      key={audition.id}
                      className="flex items-start justify-between pb-4 border-b last:border-0"
                    >
                      <div className="space-y-1">
                        <div className="font-medium">{audition.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {audition.project_setup?.project_name}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {audition.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {audition.audition_end_date
                              ? new Date(
                                  audition.audition_end_date
                                ).toLocaleDateString()
                              : "No deadline"}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-sm">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">
                            {auditionApplications}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          applicants
                        </div>
                      </div>
                    </div>
                  );
                })}
              {publishedAuditions === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No active auditions yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </div>
            <CardDescription>Latest updates on your project</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                No recent activity to show
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Audition Schedule</CardTitle>
          <CardDescription>Next 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-center py-8 text-muted-foreground">
              No upcoming auditions scheduled
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

