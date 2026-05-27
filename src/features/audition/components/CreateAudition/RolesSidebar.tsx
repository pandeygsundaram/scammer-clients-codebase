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
import { Users, DollarSign, Trash2, Edit, Copy, Send, Zap } from "lucide-react";

export default function RolesSidebar({
  roles,
  onEdit,
  onDelete,
  onDuplicate,
  onPublish,
}: any) {
  return (
    <Card className="shadow-sm sticky top-[100px]">
      <CardHeader className="border-b bg-slate-50">
        <CardTitle className="flex items-center w-full justify-between text-lg">
          <div>
          <span className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Roles Queue
          </span>
                  <CardDescription>Review before publishing</CardDescription>
</div>
          {roles.length > 0 && (
            <Badge className="bg-blue-600">{roles.length}</Badge>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="p-4">
        {roles.length === 0 ? (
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
                {roles.map((role: any, index: number) => (
                  <Card
                    key={role.id}
                    className="border-2 hover:border-blue-400 transition-colors"
                  >
                    <div className="p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          {/* ROLE HEADER */}
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-['Poppins',sans-serif] font-semibold text-black text-[13px] tabular-nums leading-none mt-[2px]">
                              {index + 1}.
                            </span>

                            <Badge
                              variant="outline"
                              className={`rounded-full text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5
            ${
              role.roleFor === "Cast"
                ? "border-blue-400/50 bg-blue-50/50 text-blue-600"
                : "border-slate-400/50 bg-slate-50 text-slate-700"
            }`}
                            >
                              {role.roleFor}
                            </Badge>
                          </div>

                          {/* TITLE */}
                          <h4 className="font-bold">
                            {role.roleFor === "Cast"
                              ? role.characterName
                              : role.position}
                          </h4>

                          {/* CAST DETAILS */}
                          {role.roleFor === "Cast" && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {role.role_category} • {role.gender} •{" "}
                              {role.ageRangeMin}-{role.ageRangeMax} yrs
                            </p>
                          )}

                          {/* CREW DETAILS */}
                          {role.roleFor === "Crew" && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {role.department} • {role.yearsExperience}
                              {role.numberOfOpenings &&
                                role.numberOfOpenings > 1 && (
                                  <span className="ml-1 text-orange-600 font-semibold">
                                    • {role.numberOfOpenings} Openings
                                  </span>
                                )}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* RATE */}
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

                      {/* ACTION BUTTONS */}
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
                ))}
              </div>
            </ScrollArea>

            <Separator className="my-4" />

            <Button
              onClick={onPublish}
              className="w-full h-12 bg-green-600 hover:bg-green-700 shadow-md"
              disabled={roles.length === 0}
            >
              <Send className="w-5 h-5 mr-2" />
              Publish All {roles.length} {roles.length === 1 ? "Role" : "Roles"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
