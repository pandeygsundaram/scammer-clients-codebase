// components/workspace/social-media/InfluencerProfileHeader.tsx

"use client";

import {
  MapPin,
  Clock,
  Youtube,
  Instagram,
  Globe,
  CheckCircle,
  Pencil,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgencyProfile, UserPlatform } from "@/lib/api/socialMediaProfile";

interface InfluencerProfileHeaderProps {
  profile: AgencyProfile;
  userPlatforms: UserPlatform[];
  onEdit: () => void;
}

export function InfluencerProfileHeader({
  profile,
  userPlatforms,
  onEdit,
}: InfluencerProfileHeaderProps) {
  const initials = profile.name
    ? profile.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <div className="flex flex-col md:flex-row gap-5 items-start">
      {/* Avatar */}
      <div className="relative shrink-0">
        <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gradient-to-br from-[#4880FF] to-[#7b6df0] flex items-center justify-center relative z-10">
          {profile.image ? (
            <img
              src={profile.image}
              alt={profile.name || "Profile"}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-3xl font-bold text-white">{initials}</span>
          )}
        </div>
        <div className="absolute bottom-1 right-1 bg-blue-500 text-white p-0.5 rounded-full border-2 border-white z-20 shadow-sm">
          <CheckCircle className="w-3.5 h-3.5 fill-white text-[#4880FF]" />
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {profile.name || "Your Channel"}
            </h1>
            <Button
              variant="outline"
              className="gap-1.5 text-[#4880FF] border-slate-200 hover:bg-slate-50 shadow-sm h-8 px-2.5 text-xs font-semibold"
              onClick={onEdit}
            >
              <Pencil className="w-3 h-3" />
              Edit Profile
            </Button>
          </div>

          {/* Type badges */}
          <div className="flex gap-1.5 flex-wrap">
            {profile.influencer_type && (
              <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-semibold text-[11px] capitalize">
                {profile.influencer_type}
              </span>
            )}
            {profile.tags && (
              <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-0.5 rounded-md font-semibold text-[11px]">
                {profile.tags}
              </span>
            )}
          </div>

          {profile.description && (
            <p className="text-slate-600 max-w-4xl leading-relaxed text-sm">
              {profile.description}
            </p>
          )}
        </div>

        {/* Meta grid */}
        <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm pt-0.5">
          {/* Location */}
          {profile.coverage_city?.length > 0 && (
            <>
              <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs">
                <MapPin className="w-3.5 h-3.5" />
                Location
              </div>
              <div className="text-slate-700 text-xs font-medium">
                {profile.coverage_city.map((c) => c.name).join(", ")}
              </div>
            </>
          )}

          {/* Response */}
          {profile.response_time && (
            <>
              <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs">
                <Clock className="w-3.5 h-3.5" />
                Response
              </div>
              <div className="text-slate-700 text-xs font-medium">
                {profile.response_time}
              </div>
            </>
          )}

          {/* Meta Role */}
          {profile.meta_role && (
            <>
              <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs">
                <Instagram className="w-3.5 h-3.5" />
                Role
              </div>
              <div className="flex gap-2 text-xs text-slate-500">
                {profile.meta_role.split(",").map((tag, i, arr) => (
                  <span key={i}>
                    {tag.trim()}
                    {i < arr.length - 1 && (
                      <span className="text-slate-300 mx-1.5">|</span>
                    )}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* YouTube Categories */}
          {profile.youtube_category && (
            <>
              <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs">
                <Youtube className="w-3.5 h-3.5" />
                Categories
              </div>
              <div className="flex gap-2 text-xs text-slate-500">
                {profile.youtube_category.split(",").map((tag, i, arr) => (
                  <span key={i}>
                    {tag.trim()}
                    {i < arr.length - 1 && (
                      <span className="text-slate-300 mx-1.5">|</span>
                    )}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Languages */}
          {profile.language?.length > 0 && (
            <>
              <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs">
                <Globe className="w-3.5 h-3.5" />
                Language
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {profile.language.map((l) => (
                  <span key={l.id} className="text-slate-500 text-xs font-medium">
                    {l.name}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
