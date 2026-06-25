"use client";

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
import { Users, DollarSign, Trash2, Edit, Copy, Send, Zap } from "lucide-react";

export default function RolesSidebar({
  roles,
  isLoading,
  onEdit,
  onDelete,
  onDuplicate,
  onPublish,
}: any) {
  return (
    <Card className="shadow-sm sticky top-6">
      <CardHeader className="border-b bg-slate-50 text-center pb-4">
        <CardTitle className="flex items-center justify-center gap-2 text-lg">
          <Zap className="w-5 h-5 text-amber-500" />
          Roles Queue
          {roles.length > 0 && (
            <Badge className="bg-blue-600 text-white">
              {roles.length}
            </Badge>
          )}
        </CardTitle>
        <CardDescription className="text-center mt-1">Review before publishing</CardDescription>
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
            <ScrollArea className="h-[500px]">
              <div className="space-y-3">
                {roles.map((role: any, index: number) => {
                  const isCast = role.roleFor === 'Cast' || role.type === 'Cast / Actor' || role.type === 'cast_actor';
                  const isCrew = role.roleFor === 'Crew' || role.type === 'Crew / Technician' || role.type === 'crew_technician';
                  const roleLabel = isCast ? 'Cast' : 'Crew';
                  
                  return (
                  <Card key={role.id} className="border-2 hover:border-blue-400 transition-colors">
                    <div className="p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge 
                              variant={isCast ? 'default' : 'secondary'}
                              className={isCast ? 'bg-blue-600 text-white' : 'bg-slate-600 text-white'}
                            >
                              {roleLabel}
                            </Badge>
                            <span className="text-xs font-mono text-muted-foreground">#{index + 1}</span>
                          </div>
                          <h4 className="font-bold">
                            {role.title || (isCast ? role.characterName : role.position)}
                          </h4>
                          {isCast && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {[
                                role.role_category || role.roleType,
                                role.gender_name,
                                (role.ageRangeMin || role.ageRangeMax) ? `${role.ageRangeMin || '?'} - ${role.ageRangeMax || '?'} yrs` : null
                              ].filter(Boolean).join(' • ')}
                            </p>
                          )}
                          {isCrew && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {[
                                role.department,
                                role.yearsExperience
                              ].filter(Boolean).join(' • ')}
                              {role.numberOfOpenings && role.numberOfOpenings > 1 && (
                                <span className="ml-1 text-orange-600 font-semibold">
                                  • {role.numberOfOpenings} Openings
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      {role.rateAmount && (
                        <div className="flex items-center gap-2 mb-2 p-2 bg-green-50 rounded text-xs">
                          <DollarSign className="w-3 h-3 text-green-600" />
                          <span className="font-semibold text-green-700">{role.rateAmount}</span>
                          {role.rateNegotiable && <Badge variant="outline" className="text-xs h-5">Negotiable</Badge>}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => onEdit(role)}
                          className="flex-1 h-8 text-xs"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => onDuplicate(role)}
                          className="h-8"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => onDelete(role.id)}
                          className="h-8 text-destructive hover:text-destructive"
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

            <Separator className="my-4" />

            <Button 
              onClick={onPublish}
              className="w-full h-12 bg-green-600 hover:bg-green-700 shadow-md text-white"
              disabled={roles.length === 0}
            >
              <Send className="w-5 h-5 mr-2" />
              Publish All {roles.length} {roles.length === 1 ? 'Role' : 'Roles'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
