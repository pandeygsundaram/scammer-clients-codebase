import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Briefcase,
  Film,
  MessageSquare,
  Clock,
  Star,
  DollarSign,
  Users,
  ArrowRight,
  Bell,
  MapPin,
  IndianRupee,
} from "lucide-react";
import { Progress } from "../ui/progress";
import { setActiveTab } from "@/components/castCrew/redux/castCrewSlice";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/shared/store/hooks";

export default function Overview() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const stats = [
    {
      title: "Active Projects",
      value: "8",
      change: "+12%",
      trend: "up",
      icon: Film,
      color: "text-zinc-900",
      bgColor: "bg-zinc-100",
    },
    {
      title: "Auditions",
      value: "24",
      change: "+8%",
      trend: "up",
      icon: Briefcase,
      color: "text-zinc-900",
      bgColor: "bg-zinc-100",
    },
    {
      title: "Schedules",
      value: "12",
      change: "-4%",
      trend: "down",
      icon: Calendar,
      color: "text-zinc-900",
      bgColor: "bg-zinc-100",
    },
    {
      title: "Messages",
      value: "7",
      change: "+2",
      trend: "up",
      icon: MessageSquare,
      color: "text-zinc-900",
      bgColor: "bg-zinc-100",
    },
  ];

  const recentAuditions = [
    {
      id: 1,
      title: "Lead Role - Romantic Drama",
      production: "Dharma Productions",
      type: "Feature Film",
      status: "pending",
      deadline: "28 Dec, 2025",
      pay: "₹15,00,000",
      rating: 4.8,
    },
    {
      id: 2,
      title: "Supporting Role - Web Series",
      production: "Red Chillies Ent.",
      type: "OTT Series",
      status: "interview",
      deadline: "05 Jan, 2026",
      pay: "₹3,50,000",
      rating: 4.5,
    },
    {
      id: 3,
      title: "Voice Over - Animation",
      production: "Yash Raj Films",
      type: "Animation",
      status: "callback",
      deadline: "30 Dec, 2025",
      pay: "₹50,000",
      rating: 5.0,
    },
  ];

  const upcomingSchedules = [
    {
      id: 1,
      title: "Look Test",
      project: "Project K",
      time: "Today, 2:00 PM",
      location: "Film City, Goregaon",
      type: "audition",
      color: "#2563EB", // Blue 600
    },
    {
      id: 2,
      title: "Script Narration",
      project: "Untitled Thriller",
      time: "Tomorrow, 11:00 AM",
      location: "Andheri West",
      type: "rehearsal",
      color: "#4F46E5", // Indigo 600
    },
    {
      id: 3,
      title: "Costume Fitting",
      project: "Royal Wedding",
      time: "22 Dec, 3:00 PM",
      location: "Mehboob Studios",
      type: "fitting",
      color: "#D97706", // Amber 600
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "interview":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "callback":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default:
        return "bg-zinc-100 text-zinc-800 border-zinc-200";
    }
  };

  return (
    <div className="space-y-6 font-sans text-zinc-900 pb-10 px-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 border border-zinc-200 rounded-md shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight mb-1">
            Namaste, Priya!
          </h1>
          <p className="text-[15px] text-zinc-500 font-medium">
            Here's what's happening in your career today.
          </p>
        </div>
        {/* <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl px-5 h-11 shadow-md transition-all">
          <Bell className="w-5 h-5 mr-2" />
          <span className="font-semibold text-[15px]">Notifications</span>
        </Button> */}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              className="p-4 border gap-0 border-zinc-200 rounded-lg shadow-sm hover:shadow-md transition-all group bg-white relative overflow-hidden"
            >
              <div className="flex justify-between items-start z-10 relative">
                <div>
                  <p className="text-[12px] uppercase tracking-wider font-bold text-zinc-500 mb-0.5">
                    {stat.title}
                  </p>
                  <h3 className="text-2xl font-bold text-zinc-900 tracking-tight text-[32px]">
                    {stat.value}
                  </h3>
                </div>
                <div
                  className={`p-2 rounded-2xl ${stat.bgColor} group-hover:bg-zinc-200 transition-colors`}
                >
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold ${stat.trend === "up" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}
                >
                  {stat.trend === "up" ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span className="text-[12px]">{stat.change}</span>
                </div>
                <span className="text-[12px] text-zinc-400 font-medium uppercase tracking-wide">
                  vs last month
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Auditions */}
        <div className="lg:col-span-2">
          <Card className="border gap-0 border-zinc-200 rounded-[24px] shadow-sm h-full bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                  Recent Applications
                </h3>
                <p className="text-sm text-zinc-500 font-medium mt-0.5">
                  Track your submission status
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  dispatch(setActiveTab("applications"));
                  router.push("/cast&crew/audition&jobs");
                }}
                className="text-zinc-600 border-zinc-200 hover:bg-zinc-50 h-8 px-3 text-xs font-bold uppercase tracking-wide rounded-xl"
              >
                View All
                <ArrowRight className="w-3.5 h-3.5 ml-2" />
              </Button>
            </div>
            <div className="divide-y divide-zinc-100">
              {recentAuditions.map((audition) => (
                <div
                  key={audition.id}
                  className="px-5 py-3.5 hover:bg-zinc-50/80 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-[16px] font-bold text-zinc-900 group-hover:text-blue-600 transition-colors">
                          {audition.title}
                        </h4>
                        <div className="text-right">
                          <div className="text-[15px] font-bold text-zinc-900 leading-none mb-1.5">
                            {audition.pay}
                          </div>
                          <div className="flex items-center justify-end gap-1.5 text-zinc-500">
                            <Clock className="w-3 h-3 text-zinc-400" />
                            <span className="text-[12px] font-medium leading-none">
                              {audition.deadline}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-500 mb-2.5 font-medium flex items-center gap-1.5 text-[14px]">
                        <Film className="w-3.5 h-3.5 text-zinc-400" />
                        {audition.production}
                      </p>

                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          className={`${getStatusColor(audition.status)} text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md border shadow-sm`}
                        >
                          {audition.status}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="border-zinc-200 text-zinc-500 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md bg-white"
                        >
                          {audition.type}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Upcoming Schedules */}
        <div>
          <Card className="border border-zinc-200 rounded-[24px] shadow-sm h-full flex flex-col bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-100 bg-white">
              <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                Today's Schedule
              </h3>
              <p className="text-sm text-zinc-500 font-medium mt-0.5">
                3 events remaining
              </p>
            </div>
            <div className="divide-y divide-zinc-100 flex-1">
              {upcomingSchedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="p-4 hover:bg-zinc-50/80 transition-all cursor-pointer group"
                >
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center gap-1 pt-1.5">
                      <div
                        className="w-2.5 h-2.5 rounded-full ring-2 ring-zinc-50"
                        style={{ backgroundColor: schedule.color }}
                      />
                      <div className="w-0.5 h-full bg-zinc-100 -mb-4 group-last:hidden" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-[14px] font-bold text-zinc-900 mb-0.5 group-hover:text-blue-600 transition-colors">
                        {schedule.title}
                      </h4>
                      <p className="text-[10px] text-zinc-500 mb-2 font-bold uppercase tracking-wider">
                        {schedule.project}
                      </p>
                      <div className="space-y-1">
                        <div className="text-xs text-zinc-600 flex items-center gap-2 font-medium">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{schedule.time}</span>
                        </div>
                        <div className="text-xs text-zinc-600 flex items-center gap-2 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{schedule.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-zinc-100 mt-auto bg-zinc-50/50">
              <Button
                variant="outline"
                className="w-full bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 h-9 text-xs font-bold uppercase tracking-wide rounded-xl shadow-sm transition-all"
              >
                View Full Calendar
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Actions & Profile Completion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Profile Completion */}
        <Card className="border border-zinc-200 rounded-[24px] shadow-sm bg-white overflow-hidden flex flex-col">
          <div className="p-6 bg-gradient-to-br from-blue-50/80 to-zinc-50/50 border-b border-blue-100/50">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                  Profile Strength
                </h3>
                <p className="text-sm text-zinc-500 font-medium">
                  Keep it up! You're doing great.
                </p>
              </div>
              <span className="text-3xl font-bold text-blue-600 tracking-tighter">
                75%
              </span>
            </div>
            <Progress
              value={75}
              className="h-2 bg-blue-100 [&>div]:bg-blue-600 rounded-full"
            />
          </div>

          <div className="p-4 bg-white flex-1">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                Recommended Actions
              </span>
              <span className="text-[11px] font-bold text-blue-600 cursor-pointer hover:underline">
                View All
              </span>
            </div>
            <div className="space-y-1">
              {[
                { label: "Add showreel video", action: "Upload", icon: Film },
                {
                  label: "Complete skills section",
                  action: "Edit",
                  icon: Star,
                },
                {
                  label: "Update availability",
                  action: "Update",
                  icon: Calendar,
                },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-50 transition-all group cursor-pointer border border-transparent hover:border-zinc-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[13px] font-bold text-zinc-700 group-hover:text-zinc-900">
                        {item.label}
                      </span>
                    </div>
                    <Button className="h-7 px-3 text-[10px] font-bold uppercase tracking-wide rounded-full bg-white border border-zinc-200 text-zinc-700 hover:border-blue-200 hover:text-blue-600 hover:bg-blue-50 shadow-sm transition-all">
                      {item.action}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Quick Stats */}
        <Card className="p-5 border border-zinc-200 rounded-[24px] shadow-sm bg-white">
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight mb-4">
            Performance Insights
          </h3>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between p-3 bg-zinc-50/50 rounded-2xl border border-zinc-200 hover:border-zinc-300 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl border border-zinc-200 flex items-center justify-center shadow-sm text-zinc-900">
                  <Star className="w-5 h-5" strokeWidth={2} />
                </div>
                <div>
                  <div className="text-[14px] font-bold text-zinc-900">
                    Profile Views
                  </div>
                  <div className="text-[11px] text-zinc-500 font-medium mt-0.5">
                    +12% from last week
                  </div>
                </div>
              </div>
              <div className="text-xl font-bold text-zinc-900 tracking-tight">
                342
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-zinc-50/50 rounded-2xl border border-zinc-200 hover:border-zinc-300 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl border border-zinc-200 flex items-center justify-center shadow-sm text-zinc-900">
                  <IndianRupee className="w-5 h-5" strokeWidth={2} />
                </div>
                <div>
                  <div className="text-[14px] font-bold text-zinc-900">
                    Total Earnings
                  </div>
                  <div className="text-[11px] text-zinc-500 font-medium mt-0.5">
                    FY 2024-25
                  </div>
                </div>
              </div>
              <div className="text-xl font-bold text-zinc-900 tracking-tight">
                ₹4.8L
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-zinc-50/50 rounded-2xl border border-zinc-200 hover:border-zinc-300 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl border border-zinc-200 flex items-center justify-center shadow-sm text-zinc-900">
                  <Users className="w-5 h-5" strokeWidth={2} />
                </div>
                <div>
                  <div className="text-[14px] font-bold text-zinc-900">
                    Connections
                  </div>
                  <div className="text-[11px] text-zinc-500 font-medium mt-0.5">
                    Casting Directors & Peers
                  </div>
                </div>
              </div>
              <div className="text-xl font-bold text-zinc-900 tracking-tight">
                128
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
