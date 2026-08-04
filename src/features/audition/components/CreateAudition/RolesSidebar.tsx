"use client";

import { useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, DollarSign, Trash2, Edit, Send, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { cn } from "@/lib/utils";

// Finding #87: hoisted from inside the .map to module scope so it is
// allocated once, not once per role per render.
const EXPERIENCE_LEVEL: Record<string, string> = {
  entry_level: "Entry Level / Fresher",
  "0_1_years": "0-1 Years",
  "1_3_years": "1-3 Years",
  "3_5_years": "3-5 Years",
  "5_10_years": "5-10 Years",
  "10_plus_years": "10+ Years",
  expert_master_level: "Expert / Master Level",
};

// Finding #101: the scroll region's height used to be an inline
// arbitrary utility; kept as a constant to signal it is a tuning knob.
const ROLES_SCROLL_HEIGHT = "h-[500px]";

export default function RolesSidebar({
  roles,
  editingRoleId,
  isLoading,
  onEdit,
  onDelete,
  onDuplicate,
  onPublish,
  pagination,
  onPageChange,
  characterTypes = [],
  isPublishing = false,
  editingRoleId,
}: any) {
  // Finding #86: previously walked the entire character-type tree per
  // role per render (O(roles x categories)). Now built once per
  // characterTypes change into a flat id->name Map.
  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    if (Array.isArray(characterTypes)) {
      for (const parent of characterTypes) {
        if (parent?.id) map.set(parent.id, parent.name);
        if (Array.isArray(parent?.children)) {
          for (const child of parent.children) {
            if (child?.id) map.set(child.id, child.name);
          }
        }
      }
    }
    return map;
  }, [characterTypes]);

  const getCategoryName = (categoryId: string): string => {
    if (!categoryId || categoryId === "cast_actor") return "";
    return categoryNameById.get(categoryId) || "";
  };

  return (
    <Card className="shadow-sm sticky top-6">
      <CardHeader className="border-b bg-[#F8FAFC] flex flex-col border-[#E5E5E5] text-left p-[24px">
        <CardTitle className="flex items-start justify-between w-full gap-2 ">
          <div className="flex items-center gap-2 text-[18px] font-[500] leading-[28px] text-[#18181B]">
            <Zap className="w-5 h-5 text-amber-500" />
            Roles Queue
          </div>

          {roles.length > 0 && (
            <Badge className="bg-blue-600 text-white text-[12px] font-[500] leading-[16px] px-2 py-1 rounded-[8px]">
              {roles.length}
            </Badge>
          )}
        </CardTitle>
        <CardDescription className="text-left w-full text-[16px] leading-[24px] font-[400]">
          Review before publishing
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={`skeleton-${i}`} className="border border-slate-200">
                <div className="p-3">
                  <Skeleton className="h-4 w-1/4 mb-3" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-1/2 mb-4" />
                  <div className="flex gap-2 mt-4">
                    <Skeleton className="h-8 w-32" />
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : roles.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <Users className="w-8 h-8 text-slate-400" />
            </div>
            <p className="font-medium text-slate-600">No roles added yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Complete the form to add roles
            </p>
          </div>
        ) : (
          <>
            <ScrollArea className={ROLES_SCROLL_HEIGHT}>
              <div className="space-y-3">
                {roles.map((role: any, index: number) => {
                  const isCast =
                    role.roleFor === "Cast" ||
                    role.type === "Cast / Actor" ||
                    role.type === "cast_actor";
                  const isCrew =
                    role.roleFor === "Crew" ||
                    role.type === "Crew / Technician" ||
                    role.type === "crew_technician";
                  const roleLabel = isCast ? "Cast" : "Crew";
                  const experienceLabel = role.yearsExperience
                    ? EXPERIENCE_LEVEL[role.yearsExperience] ||
                      role.yearsExperience
                    : "";
                  // The role currently loaded in the form - highlight it so the
                  // producer can see which queued role their edits belong to.
                  const isEditing = !!editingRoleId && role.id === editingRoleId;

                  return (
                    <Card
                      key={role.id}
                      className={cn(
                        "border-2 transition-colors",
                        isEditing
                          ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-200"
                          : "hover:border-blue-400",
                      )}
                    >
                      <div className="p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <Badge
                                variant={isCast ? "default" : "secondary"}
                                className={
                                  isCast
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-600 text-white"
                                }
                              >
                                {roleLabel}
                              </Badge>
                              <span className="text-xs font-mono text-muted-foreground">#{index + 1}</span>
                              {isEditing && (
                                <Badge className="bg-blue-600 text-white text-[10px] h-5 gap-1 animate-pulse">
                                  <Edit className="w-2.5 h-2.5" />
                                  Role Updating
                                </Badge>
                              )}
                            </div>
                            <h4 className="font-bold">
                              {role.title ||
                                (isCast
                                  ? role.characterName
                                  : role.positionName || role.position)}
                            </h4>
                            {isCast && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {[
                                  getCategoryName(role.role_category),
                                  role.gender_name,
                                  role.ageRangeMin || role.ageRangeMax
                                    ? `${role.ageRangeMin || "?"} - ${role.ageRangeMax || "?"} yrs`
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(" • ")}
                              </p>
                            )}
                            {isCrew && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {[
                                  role.departmentName || role.department,
                                  experienceLabel,
                                ]
                                  .filter(Boolean)
                                  .join(" • ")}
                                {role.numberOfOpenings &&
                                  role.numberOfOpenings > 1 && (
                                    <span className="ml-1 text-orange-600 font-semibold">
                                      {" • "}
                                      {role.numberOfOpenings} Openings
                                    </span>
                                  )}
                              </p>
                            )}
                          </div>
                        </div>

                        {role.rateAmount && (
                          <div className="flex items-center gap-2 mb-2 p-2 bg-green-50 rounded text-xs">
                            <DollarSign className="w-3 h-3 text-green-600" />
                            <span className="font-semibold text-green-700">
                              {role.rateAmount}
                            </span>
                            {role.rateNegotiable && (
                              <Badge variant="outline" className="text-xs h-5">
                                Negotiable
                              </Badge>
                            )}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(role)}
                            className={cn(
                              "flex-1 h-8 text-xs",
                              isEditing &&
                                "border-blue-500 text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-700",
                            )}
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            {isEditing ? "Editing" : "Edit"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDelete(role.id)}
                            className="h-8 text-destructive hover:text-destructive"
                            aria-label="Delete role"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </ScrollArea>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between py-2.5 border-t border-b mt-3 text-xs">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(pagination.page - 1)}
                  disabled={!pagination.hasPrev}
                  className="h-8 py-1 px-2.5 font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Prev
                </Button>
                <span className="font-semibold text-slate-500">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(pagination.page + 1)}
                  disabled={!pagination.hasNext}
                  className="h-8 py-1 px-2.5 font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Next
                </Button>
              </div>
            )}

            <Separator className="my-4" />

            <Button
              onClick={onPublish}
              className="w-full h-12 bg-green-600 hover:bg-green-700 shadow-md text-white"
              disabled={roles.length === 0 || isPublishing}
            >
              <Send className="w-5 h-5 mr-2" />
              {isPublishing
                ? "Publishing..."
                : `Publish All ${roles.length} ${roles.length === 1 ? "Role" : "Roles"}`}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
