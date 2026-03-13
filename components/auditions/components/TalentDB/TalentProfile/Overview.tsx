import React, { Fragment } from "react";
import { Card, CardContent } from "../../ui/card";
import { ABOUT_FIELDS, PHYSICAL_FIELDS, SOCIAL_LINKS } from "../constants";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";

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

  return (
    <div className="space-y-6">
      {/* Professional Bio & Basic Details */}
      <section id="about" className="max-w-5xl">
        <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
          About
        </h3>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 space-y-5">
            {/* Description */}
            <p className="text-sm leading-relaxed text-slate-600">
              {`${userData?.user?.full_name || userData?.screen_name || "Unnamed Talent"} is a versatile and dedicated ${userData?.department} professional based in ${[userData?.city, userData?.pincode].filter(Boolean).join(", ") || "Location N/A"}. With over ${userData?.experience} of industry experience, they have honed their craft in various challenging roles. Known for a strong work ethic, adaptability, and a collaborative spirit.`}
            </p>

            {/* Physical / Personal Attributes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-8 pt-2 border-t border-slate-100">
              {ABOUT_FIELDS.map((field: any) => {
                if (field.showIf && !field.showIf(userData)) return null;

                const value = field.get(userData);

                if (value === null || value === undefined) return null;
                if (Array.isArray(value) && value.length === 0) return null;

                if (field.isBadges) {
                  return (
                    <div key={field.key} className="col-span-2">
                      <span className="text-[11px] font-bold uppercase text-slate-400 block mb-1">
                        {field.label}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {value.map((u: string) => (
                          <Badge
                            key={u}
                            variant="secondary"
                            className="bg-slate-100 text-slate-700 text-xs font-medium"
                          >
                            {u}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={field.key}>
                    <span className="text-[11px] font-bold uppercase text-slate-400 block mb-1">
                      {field.label}
                    </span>
                    <span className="text-sm font-medium text-slate-900">
                      {value}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Physical Attributes (Cast Only) */}
      {userData?.user_type === "cast" && userData.physical_attribute?.id && (
        <section>
          <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
            Physical Attributes
          </h3>

          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 border-slate-100">
              {PHYSICAL_FIELDS.map((field) => {
                const value = field.get(userData);

                // 👇 Proper skip logic (null-safe)
                if (value === null || value === undefined || value === "")
                  return null;

                return (
                  <div
                    key={field.key}
                    className="p-4 bg-slate-50/30 hover:bg-slate-100/60 transition-colors"
                  >
                    <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400 block mb-1">
                      {field.label}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {value}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </section>
      )}

      {/* Social Media & Links */}
      {visibleLinks.length > 0 && (
        <section id="social-media">
          <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
            Social Media & Links
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleLinks.map((item) => {
              const url = item.getUrl(userData);
              const Icon = item.icon;
              const sub =
                typeof item.subLabel === "function"
                  ? item.subLabel(userData)
                  : item.subLabel;

              return (
                <Button
                  key={item.key}
                  variant="outline"
                  className={`h-12 justify-start gap-3 bg-white border-slate-200 group ${item.hoverBg} ${item.hoverBorder}`}
                  onClick={() => window.open(url, "_blank")}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${item.accentBg} ${item.accentHoverBg}`}
                  >
                    <Icon className={`w-4 h-4 ${item.accentColor}`} />
                  </div>

                  <div className="text-left">
                    <div className="text-sm font-medium text-slate-900">
                      {item.label}
                    </div>
                    {hasValue(sub) && (
                      <div className="text-[10px] text-slate-500">{sub}</div>
                    )}
                  </div>
                </Button>
              );
            })}
          </div>
        </section>
      )}

      {/* Union & Membership */}
      {unions.length > 0 && (
        <div className="bg-white border-zinc-200 rounded-xl">
          {/* Union Affiliations */}
          {hasUnionData && (
            <section id="union">
              <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
                Union & Membership
              </h3>

              <Card className="border-slate-200 shadow-sm">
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
                      {unions.map((u: any) => (
                        <Fragment key={u.id}>
                          {/* Membership ID */}
                          <div>
                            <span className="text-xs text-slate-500 block mb-1 font-semibold">
                              Membership ID
                            </span>
                            <span className="text-sm font-medium text-slate-900">
                              {u?.membership_number || "—"}
                            </span>
                          </div>

                          {/* Membership Status */}
                          <div>
                            <span className="text-xs text-slate-500 block mb-1">
                              Membership Status
                            </span>
                            <Badge
                              variant="outline"
                              className={
                                u?.status === "active"
                                  ? "border-green-200 text-green-700 bg-green-50"
                                  : "border-zinc-200 text-zinc-600 bg-zinc-50"
                              }
                            >
                              <div
                                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                  u?.status === "active"
                                    ? "bg-green-500"
                                    : "bg-zinc-400"
                                }`}
                              />
                              {u?.status.toUpperCase() || "Unknown"}
                            </Badge>
                          </div>

                          {/* Role / Category */}
                          <div>
                            <span className="text-xs text-slate-500 block mb-1">
                              Role / Category
                            </span>
                            <span className="text-sm font-medium text-slate-900">
                              {u?.role || "—"}
                            </span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
