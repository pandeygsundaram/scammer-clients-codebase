"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@radix-ui/react-checkbox";
import {
  BarChart3,
  Camera,
  Clock,
  DollarSign,
  Download,
  ExternalLink,
  MapPin,
  Send,
  Share2,
  Star,
  User,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuditionStore } from "@/store/useAuditionStore";
import QuickActions from "./QuickActions";
import RoleDetailsDrawer from "@/features/cast-crew/components/Audition&jobs/RoleDetailsDrawer";
import { useEffect, useState } from "react";
import ExtendDeadline from "./ExtendDeadline";
import { useAuditionTab } from "@/hooks/audition";
import apiClient from "@/lib/api-client";

export default function AuditionCardDetailed({
  audition,
  isSelected,
  onToggleSelect,
  setauditionsAll,
  isFeatured,
}: any) {
  const [viewMode, setViewMode] = useState(false);
  const [deadline, setDeadline] = useState(false);
  const [role, setRole] = useState(null);

  const { selectedMovie } = useAuditionStore();

  const fetchRoleDetails = async (roleId: string) => {
    return apiClient.get("/audition-projects/audition-role-listing/", {
      params: { role: roleId },
    });
  };

  useEffect(() => {
    async function fetchRole() {
      const res: any = await fetchRoleDetails(audition.id);
      setRole(res);
    }
    if (viewMode === true) fetchRole();
  }, [viewMode, audition.id]);

  async function shareLink() {
    if (!selectedMovie?.id || !audition) return;

    const url = `${window.location.origin}/cast-crew/audition-jobs/${selectedMovie.id}?role=${audition.id}`;

    if (navigator.share) {
      await navigator.share({
        title: "Audition Link",
        text: "Check out this audition",
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
    }
  }

  const { setAuditionTab } = useAuditionTab();

  return (
    <Card
      className={`hover:shadow-lg transition-all ${
        isSelected ? "ring-2 ring-blue-600" : ""
      }`}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Checkbox
            checked={isSelected}
            onCheckedChange={onToggleSelect}
            className="mt-1"
          />

          <div className="flex-1">
            {/* Header */}
            <div className="flex justify-end">
              <div className="flex items-start w-[98%] justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    {isFeatured && (
                      <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                        <Star className="w-3 h-3 mr-1" />
                        Featured
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-bold text-xl mb-1">{audition.title}</h3>
                  <p className="text-muted-foreground">
                    {audition.project_setup?.project_name}
                  </p>
                </div>
              </div>
              <QuickActions
                IMdetail={true}
                setAuditionTab={setAuditionTab}
                audition={audition.id}
                setDeadline={setDeadline}
                setViewMode={setViewMode}
              />
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Camera className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Role Type</div>
                  <div className="font-medium">{audition.type}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    Experience
                  </div>
                  <div className="font-medium line-clamp-1">
                    {audition?.experience_level}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    Compensation
                  </div>
                  <div className="font-medium">
                    ₹{audition.payment?.total_amount}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Deadline</div>
                  <div className="font-medium">
                    {new Date(audition.audition_end_date).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            <Separator className="mb-4" />

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {audition.no_of_application}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Applications
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {audition.shortlisted}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Accepted
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-purple-50 border-purple-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {audition.num_of_opening}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Openings
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-amber-50 border-amber-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-amber-600">0</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Interviews
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-50 border-slate-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-slate-600">0%</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Conversion
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                size="sm"
                onClick={() => {
                  setAuditionTab("pipeline");
                  const { setSelectedAuditionId, setSelectedRoleType } = useAuditionStore.getState();
                  setSelectedAuditionId(audition.id);
                  setSelectedRoleType(audition.type?.toLowerCase().includes("crew") ? "crew" : "cast");
                }}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Go to Pipeline
              </Button>
              <Button variant="outline" className="border" size="sm">
                <Send className="w-4 h-4 mr-2" />
                Message Applicants
              </Button>
              <Button variant="outline" size="sm">
                <BarChart3 className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
              <Button onClick={() => shareLink()} variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share Link
              </Button>
            </div>
          </div>
          {viewMode && (
            <RoleDetailsDrawer setViewMode={setViewMode} role={role} />
          )}

          {deadline && (
            <ExtendDeadline
              setauditionsAll={setauditionsAll}
              auditionId={audition.id}
              setDeadline={setDeadline}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

