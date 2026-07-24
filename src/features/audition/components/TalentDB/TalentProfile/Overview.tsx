import React, { Fragment } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ABOUT_FIELDS, PHYSICAL_FIELDS, SOCIAL_LINKS } from "../constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  User,
  Award,
  Globe,
  ExternalLink,
  Briefcase,
  Phone,
  Mail,
  MapPin,
  UserRound,
  UserCog,
} from "lucide-react";

const EXPERIENCE_LEVEL = {
  entry_level: "Entry Level",
  "0_1_years": "0-1 Years",
  "1_3_years": "1-3 Years",
  "3_5_years": "3-5 Years",
  "5_10_years": "5-10 Years",
  "10_plus_years": "10+ Years (Senior)",
  expert_master_level: "Expert / Master Level",
} as const;

// Union membership status palette (model choices: active/pending/expired).
const UNION_STATUS_STYLES: Record<
  string,
  { label: string; dot: string; badge: string }
> = {
  active: {
    label: "Active",
    dot: "bg-green-500",
    badge: "border-green-200 text-green-700 bg-green-50",
  },
  pending: {
    label: "Pending",
    dot: "bg-amber-500",
    badge: "border-amber-200 text-amber-700 bg-amber-50",
  },
  expired: {
    label: "Expired",
    dot: "bg-red-500",
    badge: "border-red-200 text-red-700 bg-red-50",
  },
};

export default function Overview({ userData }: any) {
  const hasValue = (v: any) => {
    if (v === null || v === undefined) return false;
    if (typeof v === "string" && v.trim() === "") return false;
    if (Array.isArray(v) && v.length === 0) return false;
    return true;
  };

  const visibleLinks = SOCIAL_LINKS.filter((item) => {
    const url = item.getUrl(userData);
    return hasValue(url);
  });

  const unions = userData?.union
    ? Array.isArray(userData.union)
      ? userData.union
      : [userData.union]
    : [];

  const hasUnionData = unions.some(
    (u: any) =>
      u?.primary_membership ||
      u?.membership_number ||
      u?.status ||
      u?.role ||
      u?.agent_details,
  );

  const fullName =
    userData?.user?.full_name || userData?.screen_name || "Unnamed Talent";

  const department = userData?.user?.department?.name || "Artist";

  const location =
    [userData?.city, userData?.pincode].filter(Boolean).join(", ") ||
    "Location N/A";

  const dob = userData?.user?.dob;
  const age = dob
    ? new Date().getFullYear() - new Date(dob).getFullYear()
    : null;

  const yearsOfExperience = userData?.cast_experiences?.total_experience || "0";

  const experienceLevel = userData?.cast_experiences?.experience_level
    ? EXPERIENCE_LEVEL[
        userData.cast_experiences
          .experience_level as keyof typeof EXPERIENCE_LEVEL
      ]
    : yearsOfExperience
      ? yearsOfExperience < 3
        ? "Beginner"
        : yearsOfExperience < 8
          ? "Intermediate"
          : "Expert"
      : null;

  const playingAge =
    userData?.playing_age_min &&
    userData?.playing_age_max &&
    `${userData.playing_age_min} - ${userData.playing_age_max}`;

  const ethnicity = userData?.ethnicity || "South Asian";

  const languages = userData?.skills?.language_skill || [];

  // Manager / Agent details - pulled from the cast/crew settings'
  // `contact_person*` fields. BE now persists `contact_person_agency`,
  // `contact_person_state` (UUID) and `contact_person_city` on GET + PATCH.
  const managerName = userData?.contact_person;
  const managerRole = userData?.contact_person_designation;
  const managerPhone = userData?.contact_person_phone;
  const managerEmail = userData?.contact_person_email;
  const managerAgency = userData?.contact_person_agency;
  // `contact_person_state` comes back as a { id, name } object on GET;
  // `contact_person_city` is a plain string. Guard both shapes.
  const managerState =
    typeof userData?.contact_person_state === "object"
      ? userData?.contact_person_state?.name
      : userData?.contact_person_state;
  const managerCity = userData?.contact_person_city;
  const managerLocation = [managerCity, managerState]
    .filter(Boolean)
    .join(", ");
  // State/city alone is not enough to show the section - it must carry a real
  // manager/agency detail (name, role, phone, email or agency). A record that
  // only has the agent's location stays hidden.
  const hasManagerData = !!(
    managerName ||
    managerRole ||
    managerPhone ||
    managerEmail ||
    managerAgency
  );

  // Industry Affiliations - array of { name, language } per the design
  // (e.g. "Bollywood (Hindi)", "Tollywood (Tamil)"). Field is FE-only
  // today; we fall back to `[]` so the row hides cleanly.
  const industryAffiliations: Array<{ name: string; language?: string }> =
    Array.isArray(userData?.industry_affiliations)
      ? userData.industry_affiliations
      : [];

  return (
    <div className="space-y-6">
      {/* Cast & Crew Management / Agency */}
      {hasManagerData && (
        <section id="management" className="w-full">
          <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-zinc-700" />
            Cast &amp; Crew Management/Agency
          </h3>

          <Card className="border-zinc-300 border shadow-sm">
            <CardContent className="p-5 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 block mb-3">
                  Agent / Manager Details
                </span>

                <div className="flex items-center gap-5 flex-wrap">
                  {/* Avatar + Name + Role */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                      <UserRound className="w-5 h-5 text-slate-500" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold text-slate-900 leading-tight truncate">
                        {managerName || "-"}
                      </span>
                      {managerRole && (
                        <span className="text-xs text-slate-500 leading-tight">
                          {managerRole}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Phone */}
                  {managerPhone && (
                    <>
                      <span className="text-slate-300">•</span>
                      <a
                        href={`tel:${managerPhone}`}
                        className="flex items-center gap-1.5 text-sm text-[#007FFF] hover:underline"
                      >
                        <Phone className="w-4 h-4" />
                        {managerPhone}
                      </a>
                    </>
                  )}

                  {/* Email */}
                  {managerEmail && (
                    <>
                      <span className="text-slate-300">•</span>
                      <a
                        href={`mailto:${managerEmail}`}
                        className="flex items-center gap-1.5 text-sm text-[#007FFF] hover:underline"
                      >
                        <Mail className="w-4 h-4" />
                        Email
                      </a>
                    </>
                  )}
                </div>
              </div>

              {/* Agency row - separate sub-card with a zinc fill,
                  matches the design ref. Shows the agency name plus the
                  agent's city / state when present. */}
              {(managerAgency || managerLocation) && (
                <div className="rounded-lg bg-slate-50 px-4 py-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                  {managerAgency && (
                    <span>
                      <span className="text-xs font-semibold text-slate-600">
                        Agency:{" "}
                      </span>
                      <span className="text-sm text-slate-900 font-medium">
                        {managerAgency}
                      </span>
                    </span>
                  )}
                  {managerAgency && managerLocation && (
                    <span className="text-slate-300">•</span>
                  )}
                  {managerLocation && (
                    <span className="flex items-center gap-1 text-sm text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {managerLocation}
                    </span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      )}

      {/* Professional Bio & Basic Details */}
      <section id="about" className="w-full">
        <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
          <UserCog className="w-5 h-5 text-zinc-700" />
          Professional Bio
        </h3>

        <Card className="border-zinc-300 border  shadow-sm">
          <CardContent className="p-5 space-y-5">
            {/* Description */}
            <p className="text-sm leading-relaxed text-[rgb(5,5,5)] whitespace-pre-line">
              {userData?.about_user ||
                `${fullName} is a versatile and dedicated ${department} professional based in ${location}.
      With over ${yearsOfExperience ?? "several"} years of industry experience, they have honed their craft
      in various challenging roles. Known for a strong work ethic, adaptability, and a collaborative spirit.`}
            </p>

            {/* Info Grid */}
            <div
              className={`grid gap-x-8 pt-2 border-t border-slate-100 ${
                userData?.user_type === "cast" ? "grid-cols-4" : "grid-cols-3"
              }`}
            >
              {/* Playing Age */}
              {userData?.user_type === "cast" && playingAge && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 block mb-1">
                    Playing Age Range
                  </span>
                  <span className="text-base font-semibold text-slate-900" suppressHydrationWarning>
                    {playingAge} Years
                  </span>
                </div>
              )}

              {/* Experience */}
              {yearsOfExperience && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 block mb-1">
                    Year of Exp.
                  </span>
                  <span className="text-base font-semibold text-slate-900" suppressHydrationWarning>
                    {yearsOfExperience} Years
                  </span>
                </div>
              )}

              {/* Experience Level */}
              {experienceLevel && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 block mb-1">
                    Exp. Level
                  </span>
                  <span className="text-base font-semibold text-slate-900">
                    {experienceLevel}
                  </span>
                </div>
              )}

              {/* Ethnicity - cast only; not shown on crew profiles. */}
              {userData?.user_type === "cast" && ethnicity && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 block mb-1">
                    Ethnicity
                  </span>
                  <span className="text-base font-semibold text-slate-900">
                    {ethnicity}
                  </span>
                </div>
              )}
            </div>

            {/* Languages */}
            {languages.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 block mb-2">
                  Languages
                </span>

                <div className="flex flex-wrap gap-2">
                  {languages.map((lang: any) => (
                    <div
                      key={lang.name || lang.name}
                      className="px-2.5 py-1 bg-white border border-slate-300 rounded-[10px]"
                    >
                      <span className="font-semibold text-slate-900 text-[12px]">
                        {lang.name}
                      </span>

                      {lang.experience && (
                        <>
                          <span className="text-slate-400 mx-1.5 text-[14px]">
                            |
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400 uppercase">
                            {lang.experience}
                          </span>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Physical Attributes (Cast Only) */}
      {userData?.user_type === "cast" && userData.physical_attribute?.id && (
        <section>
          <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
            <User className="w-5 h-5 text-zinc-700" />
            Physical Attributes
          </h3>

          <Card className="border-zinc-300 border shadow-sm overflow-hidden">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 border-slate-100">
              {PHYSICAL_FIELDS.map((field) => {
                const value = field.get(userData);

                // skip empty values
                if (value === null || value === undefined || value === "")
                  return null;

                return (
                  <div
                    key={field.key}
                    className="pl-6 pr-3 py-3 bg-slate-50/30 md:col-span-1 text-left"
                  >
                    <span className="text-[11px] uppercase font-bold tracking-wide text-slate-400 block mb-0.5">
                      {field.label}
                    </span>

                    <span className="font-semibold text-slate-900 text-base">
                      {value}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </section>
      )}

      {/* Union & Industry Membership */}
      {(unions.length > 0 || industryAffiliations.length > 0) && (
        <div className="bg-white border-zinc-300 rounded-xl">
          {(hasUnionData || industryAffiliations.length > 0) && (
            <section id="union">
              <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-zinc-700" />
                Union &amp; Industry Membership
              </h3>

              <Card className="border-zinc-300 border   shadow-sm">
                <CardContent className="p-6 space-y-6">
                  {/* Union Affiliations */}
                  <div>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-3">
                      Union Affiliations
                    </span>

                    {unions?.length > 0 ? (
                      <div className="flex items-center gap-3 text-sm font-medium text-slate-900 flex-wrap">
                        {unions.map((u: any, index: number) => (
                          <Fragment key={u.id}>
                            <span>
                              {u?.primary_membership || "Unknown Union"}
                            </span>
                            {index !== unions.length - 1 && (
                              <span className="text-slate-300">|</span>
                            )}
                          </Fragment>
                        ))}
                      </div>
                    ) : (
                      <span className="text-sm text-slate-500">
                        No union affiliations
                      </span>
                    )}
                  </div>

                  {/* Membership Details */}
                  {unions?.length > 0 && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
                      {unions.map((u: any) => {
                        // Union membership status is one of active/pending/
                        // expired. The Talent DB API sends the display label
                        // ("Active"), profile settings the raw key ("active");
                        // normalize case and default to active (model default).
                        const key = String(u?.status ?? "").trim().toLowerCase();
                        const st =
                          UNION_STATUS_STYLES[key] ?? UNION_STATUS_STYLES.active;
                        return (
                          <Fragment key={u.id}>
                            {/* Membership ID */}
                            <div>
                              <span className="text-xs text-slate-500 block mb-1 font-semibold">
                                Membership ID
                              </span>
                              <span className="text-sm font-medium text-slate-900">
                                {u?.membership_number || "-"}
                              </span>
                            </div>

                            {/* Membership Status */}
                            <div>
                              <span className="text-xs text-slate-500 block mb-1">
                                Membership Status
                              </span>
                              <Badge variant="outline" className={st.badge}>
                                <div
                                  className={`w-1.5 h-1.5 rounded-full mr-1.5 ${st.dot}`}
                                />
                                {st.label}
                              </Badge>
                            </div>

                            {/* Role / Category */}
                            <div>
                              <span className="text-xs text-slate-500 block mb-1">
                                Role / Category
                              </span>
                              <span className="text-sm font-medium text-slate-900">
                                {u?.role || "-"}
                              </span>
                            </div>
                          </Fragment>
                        );
                      })}
                    </div>
                  )}

                  {/* Industry Affiliations - pipe-separated list of
                      cinema industries the talent works in (e.g.
                      "Bollywood (Hindi) | Tollywood (Tamil)"). Hidden
                      when the BE doesn't ship `industry_affiliations`. */}
                  {industryAffiliations.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-3">
                        Industry Affiliations
                      </span>
                      <div className="flex items-center gap-3 text-sm font-medium text-slate-900 flex-wrap">
                        {industryAffiliations.map((ind, i) => (
                          <Fragment key={`${ind.name}-${i}`}>
                            <span>
                              {ind.name}
                              {ind.language && (
                                <span className="text-slate-500 font-normal">
                                  {" "}
                                  ({ind.language})
                                </span>
                              )}
                            </span>
                            {i !== industryAffiliations.length - 1 && (
                              <span className="text-slate-300">|</span>
                            )}
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}
        </div>
      )}

      {/* Social Media & Links */}
      {visibleLinks.length > 0 && (
        <section id="social-media">
          <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
            <Globe className="w-5 h-5 text-zinc-700" />
            Social Media & Links
          </h3>

          <div className="flex flex-wrap gap-3">
            {visibleLinks.map((item) => {
              const url = item.getUrl(userData);
              const Icon = item.icon;
              const sub =
                typeof item.subLabel === "function"
                  ? item.subLabel(userData)
                  : item.subLabel;

              return (
                <button
                  key={item.key}
                  onClick={() => window.open(url, "_blank")}
                  className={`group relative flex items-center gap-2.5 px-3 w-56 h-14 bg-white border border-zinc-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 text-left`}
                >
                  {/* Icon Container */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${item.accentBg}`}
                  >
                    <Icon className={`w-4 h-4 ${item.accentColor}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pr-5">
                    <div className="text-[13px] font-bold text-zinc-900 leading-tight truncate">
                      {item.label}
                    </div>
                    {hasValue(sub) && (
                      <div className="text-[11px] text-zinc-500 truncate font-medium">
                        {sub}
                      </div>
                    )}
                  </div>

                  {/* External Link Icon */}
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 group-hover:opacity-100 transition-opacity">
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
