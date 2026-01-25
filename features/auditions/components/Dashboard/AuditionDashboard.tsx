"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks"; // Adjust path as needed
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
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
import {
  fetchAuditions,
  fetchStatistics,
  selectMovie,
} from "@/features/auditions/redux/auditionSlice";
import { ApplicationStatus } from "../../lib/utils/types";
import { api } from "@/shared/lib/api/client";

export default function AuditionDashboard() {
  const dispatch = useAppDispatch();
  const { auditions, statistics, selectedMovie, loading, error } =
    useAppSelector((state) => state.audition);

  // TODO: Integrate applications data from Redux once applicationsSlice is created
  // const { applications } = useAppSelector((state) => state.applications);
  const [applications, setApplications] = useState<any[]>([]);

  // TODO: Integrate talent data from Redux once talentSlice is created
  // const { talents } = useAppSelector((state) => state.talent);
  const [talentCount, setTalentCount] = useState(0);

  useEffect(() => {
    dispatch(fetchAuditions());
    dispatch(fetchStatistics());

    // TODO: Dispatch fetchApplications() once ApplicationActionHandler is created
    // TODO: Dispatch fetchTalents() once TalentActionHandler is created
  }, [dispatch]);

  // TODO: Replace with API call to fetch applications:
  // useEffect(() => {
  //   const result = await ApplicationActionHandler.fetchApplications();
  //   if (result.success) {
  //     setApplications(result.data.results);
  //   }
  // }, []);

  // TODO: Replace with API call to fetch talent count:
  // useEffect(() => {
  //   const result = await TalentActionHandler.fetchAllTalents();
  //   if (result.success) {
  //     setTalentCount(result.data.results.length);
  //   }
  // }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Analytics Data from Redux
  const totalAuditions = auditions?.length || 0;
  const publishedAuditions =
    auditions?.filter((a) => a.status === "Published" || a.status === "Active")
      .length || 0;
  const totalApplications = applications?.length || 0;
  const selectedApplications =
    applications?.filter((a) => a.status === ApplicationStatus.SELECTED)
      .length || 0;
  const totalTalent = talentCount;

  // Application Status Distribution
  const statusData = [
    {
      name: "New",
      value:
        applications?.filter((a) => a.status === ApplicationStatus.NEW)
          .length || 0,
      color: "#94a3b8",
    },
    {
      name: "Shortlisted",
      value:
        applications?.filter((a) => a.status === ApplicationStatus.SHORTLISTED)
          .length || 0,
      color: "#3b82f6",
    },
    {
      name: "Audition Scheduled",
      value:
        applications?.filter(
          (a) => a.status === ApplicationStatus.AUDITION_SCHEDULED,
        ).length || 0,
      color: "#8b5cf6",
    },
    {
      name: "Callback",
      value:
        applications?.filter((a) => a.status === ApplicationStatus.CALLBACK)
          .length || 0,
      color: "#eab308",
    },
    {
      name: "Selected",
      value:
        applications?.filter((a) => a.status === ApplicationStatus.SELECTED)
          .length || 0,
      color: "#22c55e",
    },
    {
      name: "Rejected",
      value:
        applications?.filter((a) => a.status === ApplicationStatus.REJECTED)
          .length || 0,
      color: "#ef4444",
    },
  ];

  // Applications by Role
  const roleData =
    auditions?.map((audition) => ({
      name:
        audition.roleName.substring(0, 20) +
        (audition.roleName.length > 20 ? "..." : ""),
      applications:
        applications?.filter((app) => app.roleId === audition.id).length || 0,
    })) || [];

  // Weekly Application Trend - derived from applications data
  // TODO: Implement actual date-based filtering for weekly trends
  // For now, showing placeholder data until applications are fully integrated
  const weeklyData = [
    { week: "Week 1", applications: 0 },
    { week: "Week 2", applications: 0 },
    { week: "Week 3", applications: 0 },
    { week: "Week 4", applications: 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2>Dashboard Overview</h2>
        <p className="text-muted-foreground mt-1">
          Your film production audition management at a glance
        </p>
      </div>

      {/* Key Metrics */}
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
            <div className="text-xs text-muted-foreground">
              {totalAuditions} total auditions
            </div>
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
              {/* TODO: Calculate actual trend from historical data */}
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
              {totalApplications > 0
                ? ((selectedApplications / totalApplications) * 100).toFixed(1)
                : 0}
              % conversion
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
            <div className="text-xs text-muted-foreground">
              Cast & Crew database
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Upcoming Auditions
            </CardDescription>
            <CardTitle className="text-3xl">
              {/* TODO: Calculate from scheduled interviews in applications */}0
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Next 7 days</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Applications by Status */}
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
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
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

        {/* Applications by Role */}
        <Card>
          <CardHeader>
            <CardTitle>Applications by Role</CardTitle>
            <CardDescription>Number of applicants per role</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={roleData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  fontSize={11}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="applications" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Application Trend */}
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
              <Line
                type="monotone"
                dataKey="applications"
                stroke="#3b82f6"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Active Auditions & Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Auditions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Active Auditions</CardTitle>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </div>
            <CardDescription>Currently published roles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {auditions
                ?.filter(
                  (a) => a.status === "Published" || a.status === "Active",
                )
                .slice(0, 3)
                .map((audition) => {
                  const auditionApplications =
                    applications?.filter((app) => app.roleId === audition.id)
                      .length || 0;

                  return (
                    <div
                      key={audition.id}
                      className="flex items-start justify-between pb-4 border-b last:border-0"
                    >
                      <div className="space-y-1">
                        <div className="font-medium">{audition.roleName}</div>
                        <div className="text-sm text-muted-foreground">
                          {audition.projectTitle}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {audition.roleType}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {audition.auditionDetails?.auditionType ||
                              "Offline"}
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

        {/* Recent Applications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Applications</CardTitle>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </div>
            <CardDescription>Latest submissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {applications?.slice(0, 3).map((application) => (
                <div
                  key={application.id}
                  className="flex items-start gap-3 pb-4 border-b last:border-0"
                >
                  <Avatar>
                    <AvatarImage src={application.applicantPhoto} />
                    <AvatarFallback>
                      {application.applicantName
                        ?.split(" ")
                        .map((n: string) => n[0])
                        .join("") || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="font-medium">
                      {application.applicantName}
                    </div>
                    <div className="text-sm text-muted-foreground truncate">
                      {application.appliedForRole}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {application.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(application.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              ))}

              {totalApplications === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No applications yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Audition Schedule</CardTitle>
          <CardDescription>Next 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* TODO: Fetch scheduled interviews from applications data */}
            {/* Filter interviews with scheduled dates in the next 7 days */}
            {applications
              ?.filter((app) => {
                if (!app.interviews?.length) return false;
                const nextWeek = new Date();
                nextWeek.setDate(nextWeek.getDate() + 7);
                return app.interviews.some((interview: any) => {
                  const interviewDate = new Date(interview.scheduledDate);
                  return (
                    interviewDate >= new Date() && interviewDate <= nextWeek
                  );
                });
              })
              .flatMap(
                (app) =>
                  app.interviews
                    ?.filter((interview: any) => {
                      const nextWeek = new Date();
                      nextWeek.setDate(nextWeek.getDate() + 7);
                      const interviewDate = new Date(interview.scheduledDate);
                      return (
                        interviewDate >= new Date() && interviewDate <= nextWeek
                      );
                    })
                    .map((interview: any) => ({
                      id: interview.id,
                      date: interview.scheduledDate,
                      role: app.appliedForRole,
                      project: auditions?.find((a) => a.id === app.roleId)
                        ?.projectTitle,
                      location: interview.location || "TBD",
                      type: interview.type || "Offline",
                    })) || [],
              )
              .slice(0, 3)
              .map((schedule: any) => (
                <div
                  key={schedule.id}
                  className="flex items-start gap-4 pb-4 border-b last:border-0"
                >
                  <div className="flex-shrink-0 text-center">
                    <div className="text-2xl font-medium">
                      {new Date(schedule.date).getDate()}
                    </div>
                    <div className="text-xs text-muted-foreground uppercase">
                      {new Date(schedule.date).toLocaleDateString("en-US", {
                        month: "short",
                      })}
                    </div>
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="font-medium">{schedule.role}</div>
                    <div className="text-sm text-muted-foreground">
                      {schedule.project}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Badge variant="outline" className="text-xs">
                        {schedule.type}
                      </Badge>
                      <span className="text-muted-foreground">
                        {schedule.location}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

            {applications?.filter((app: any) => app.interviews?.length)
              .length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No upcoming auditions scheduled
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
