import React from "react";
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

              <div className="bg-white border border-zinc-200 rounded-xl shadow-sm">
                <div className="p-5 border-b border-zinc-100">
                  <h4 className="text-xs uppercase font-bold text-zinc-400 tracking-wider mb-3">
                    Union Affiliations
                  </h4>

                  {/* Union Badges */}
                  <div className="space-y-2 mb-4">
                    {unions.some((u: any) => u?.primary_membership) ? (
                      unions
                        .filter((u: any) => u?.primary_membership)
                        .map((u: any) => (
                          <div
                            key={u.id}
                            className="flex items-center gap-2 text-sm"
                          >
                            <Badge
                              variant="outline"
                              className="bg-blue-50 border-blue-200 text-blue-700 text-xs font-semibold"
                            >
                              <span className="text-zinc-600">
                                {u.primary_membership}
                              </span>
                            </Badge>
                          </div>
                        ))
                    ) : (
                      <span className="text-sm text-zinc-500">
                        No union affiliations
                      </span>
                    )}
                  </div>

                  {/* Membership Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {unions.map((u: any) => (
                      <div
                        key={u.id}
                        className="border rounded-lg p-3 bg-zinc-50 space-y-2"
                      >
                        <div>
                          <div className="text-xs text-zinc-500 mb-1">
                            Membership ID
                          </div>
                          <div className="text-xs font-mono font-semibold text-zinc-900">
                            {u?.membership_number || "—"}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-zinc-500 mb-1">
                            Status
                          </div>
                          <Badge
                            className={
                              u?.status === "active"
                                ? "bg-green-500 text-white text-xs"
                                : "bg-zinc-400 text-white text-xs"
                            }
                          >
                            {u?.status || "Unknown"}
                          </Badge>
                        </div>

                        <div>
                          <div className="text-xs text-zinc-500 mb-1">
                            Category
                          </div>
                          <div className="text-sm font-semibold text-zinc-900">
                            {u?.role || "—"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
