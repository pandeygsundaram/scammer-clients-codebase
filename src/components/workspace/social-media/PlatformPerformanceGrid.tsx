// components/workspace/social-media/PlatformPerformanceGrid.tsx

"use client";

import { useState } from "react";
import { BarChart3, Plus, Pencil, Trash2, Youtube, Instagram, Facebook, Twitter, Linkedin, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserPlatform, SocialMediaType, createUserPlatform, updateUserPlatform, deleteUserPlatform } from "@/lib/api/socialMediaProfile";
import { AddEditPlatformDialog } from "./AddEditPlatformDialog";
import toast from "react-hot-toast";

interface PlatformPerformanceGridProps {
  userPlatforms: UserPlatform[];
  availableSocialMedia: SocialMediaType[];
  onRefresh: () => Promise<void>;
}

function getPlatformStyle(code: string) {
  const c = (code || "").toLowerCase();
  if (c === "youtube") return { bg: "bg-red-50", border: "border-red-100", icon: <Youtube className="w-4 h-4 text-red-600" />, color: "text-red-600" };
  if (c === "meta" || c === "facebook") return { bg: "bg-blue-50", border: "border-blue-100", icon: <Facebook className="w-4 h-4 text-blue-600" />, color: "text-blue-600" };
  if (c === "instagram") return { bg: "bg-pink-50", border: "border-pink-100", icon: <Instagram className="w-4 h-4 text-pink-600" />, color: "text-pink-600" };
  if (c === "x" || c === "twitter") return { bg: "bg-slate-100", border: "border-slate-200", icon: <Twitter className="w-4 h-4 text-slate-900" />, color: "text-slate-900" };
  if (c === "linkedin") return { bg: "bg-blue-50", border: "border-blue-100", icon: <Linkedin className="w-4 h-4 text-blue-700" />, color: "text-blue-700" };
  return { bg: "bg-slate-50", border: "border-slate-100", icon: <Globe className="w-4 h-4 text-slate-500" />, color: "text-slate-500" };
}

export function PlatformPerformanceGrid({
  userPlatforms,
  availableSocialMedia,
  onRefresh,
}: PlatformPerformanceGridProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState<UserPlatform | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this platform?")) return;
    try {
      setIsDeleting(id);
      await deleteUserPlatform(id);
      toast.success("Platform removed");
      await onRefresh();
    } catch {
      toast.error("Failed to remove platform");
    } finally {
      setIsDeleting(null);
    }
  };

  const handleEdit = (platform: UserPlatform) => {
    setEditingPlatform(platform);
    setDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingPlatform(null);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-5 h-5 text-slate-400" />
          <h2 className="text-xl font-bold text-slate-900">Platform Performance</h2>
          <span className="text-sm text-slate-400 font-medium">({userPlatforms.length} platforms)</span>
        </div>
        <Button
          onClick={handleAddNew}
          className="gap-2 bg-[#4880FF] hover:bg-[#3b6ed6] text-white rounded-xl h-9 px-4 text-sm font-semibold shadow-sm shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          Add Platform
        </Button>
      </div>

      {/* Platform Cards */}
      {userPlatforms.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">No platforms yet</h3>
          <p className="text-slate-500 text-sm mb-4">Add your social media platforms to showcase your reach and engagement.</p>
          <Button
            onClick={handleAddNew}
            variant="outline"
            className="gap-2 border-[#4880FF] text-[#4880FF] hover:bg-blue-50"
          >
            <Plus className="w-4 h-4" />
            Add Your First Platform
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userPlatforms.map((platform) => {
            // Fix: code and name are optional — use || "" to satisfy TS
            const style = getPlatformStyle(platform.socialmedia.code);
            const extraFields = Object.entries(platform.extra_fields || {});

            return (
              <Card
                key={platform.id}
                className="p-4 border shadow-sm bg-white rounded-2xl hover:shadow-md transition-shadow"
              >
                {/* Platform header */}
                <div className="flex items-center justify-between border-b border-slate-50 pb-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl ${style.bg} border ${style.border}`}>
                      {style.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {platform.socialmedia.name}
                      </h3>
                      {platform.profile_link && (
                        <a
                          href={platform.profile_link.startsWith("http") ? platform.profile_link : `https://${platform.profile_link}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-slate-400 hover:text-[#4880FF] transition-colors"
                        >
                          {platform.profile_link}
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-slate-400 hover:text-[#4880FF] hover:bg-blue-50 rounded-lg"
                      onClick={() => handleEdit(platform)}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                      onClick={() => handleDelete(platform.id)}
                      disabled={isDeleting === platform.id}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Stats */}
                {extraFields.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {extraFields.map(([key, value]) => (
                      <div
                        key={key}
                        className="px-3 py-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between hover:bg-slate-100 transition-colors"
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{key}</span>
                        <span className="text-sm font-bold text-slate-900">{String(value)}</span>
                      </div>
                    ))}
                    {platform.total_views && (
                      <div className="px-3 py-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Total Views</span>
                        <span className="text-sm font-bold text-slate-900">{platform.total_views}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-10 flex items-center justify-center text-slate-400 text-[11px] bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    No stats yet — click edit to add
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Platform Dialog */}
      <AddEditPlatformDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        platform={editingPlatform}
        availableSocialMedia={availableSocialMedia}
        onSaved={async () => {
          setDialogOpen(false);
          await onRefresh();
        }}
      />
    </div>
  );
}
