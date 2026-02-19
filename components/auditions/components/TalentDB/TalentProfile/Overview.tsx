import React from "react";
import { Card, CardContent } from "../../ui/card";
import { ABOUT_FIELDS, PHYSICAL_FIELDS } from "../constants";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { ExternalLink } from "lucide-react";

export default function Overview({ userData }: any) {
  return (
    <div className="space-y-12">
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

                // Skip empty fields
                if (!value || (Array.isArray(value) && value.length === 0)) {
                  return null;
                }

                // Union & Memberships (badges)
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

                // Normal fields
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
      {userData?.user_type === "cast" && (
        <section>
          <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
            Physical Attributes
          </h3>

          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 border-slate-100">
              {PHYSICAL_FIELDS.map((field) => {
                const value = field.get(userData);

                // 👇 Skip if value is missing / empty / placeholder
                if (!value || value === "N/A") return null;

                return (
                  <div key={field.key} className="p-4 bg-slate-50/30">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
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
      {userData?.website && (
        <section id="social-media">
          <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
            Social Media & Links
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Portfolio Website */}
            {userData?.website && (
              <Button
                variant="outline"
                className="h-12 justify-start gap-3 bg-white hover:bg-slate-50 border-slate-200"
                onClick={() => window.open(userData.website, "_blank")}
              >
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                  <ExternalLink className="w-4 h-4 text-slate-600" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium text-slate-900">
                    Portfolio Website
                  </div>
                  <div className="text-[10px] text-slate-500">View Work</div>
                </div>
              </Button>
            )}

            {/* Instagram */}
            {userData?.instagram && (
              <Button
                variant="outline"
                className="h-12 justify-start gap-3 bg-white hover:bg-pink-50 border-slate-200 hover:border-pink-200 group"
                onClick={() =>
                  window.open(
                    userData.instagram.startsWith("http")
                      ? userData.instagram
                      : `https://instagram.com/${userData.instagram.replace("@", "")}`,
                    "_blank",
                  )
                }
              >
                <div className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center group-hover:bg-pink-100">
                  <ExternalLink className="w-4 h-4 text-pink-600" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium text-slate-900 group-hover:text-pink-700">
                    Instagram
                  </div>
                  <div className="text-[10px] text-slate-500 group-hover:text-pink-600">
                    @{userData.instagram.replace("@", "")}
                  </div>
                </div>
              </Button>
            )}

            {userData?.whatsapp_number && (
              <Button
                variant="outline"
                className="h-12 justify-start gap-3 bg-white hover:bg-pink-50 border-slate-200 hover:border-pink-200 group"
                onClick={() =>
                  window.open(
                    userData.instagram.startsWith("http")
                      ? userData.instagram
                      : `https://instagram.com/${userData.instagram.replace("@", "")}`,
                    "_blank",
                  )
                }
              >
                <div className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center group-hover:bg-pink-100">
                  <ExternalLink className="w-4 h-4 text-pink-600" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium text-slate-900 group-hover:text-pink-700">
                    Instagram
                  </div>
                  <div className="text-[10px] text-slate-500 group-hover:text-pink-600">
                    @{userData.instagram.replace("@", "")}
                  </div>
                </div>
              </Button>
            )}
          </div>
        </section>
      )}

      {/* Union & Membership */}
      {userData?.union?.length && (
        <section id="union">
          <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
            Union & Membership
          </h3>

          <div className="bg-white border border-zinc-200 rounded-xl shadow-sm">
            {/* Union Affiliations */}
            {userData.union && (
              <div className="p-5 border-b border-zinc-100">
                <h4 className="text-xs uppercase font-bold text-zinc-400 tracking-wider mb-3">
                  Union Affiliations
                </h4>

                <div className="space-y-2 mb-4">
                  {userData?.union?.length ? (
                    userData.union.map((u: any) => (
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

                {/* Membership Details */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">
                      Membership ID
                    </div>
                    <div className="text-xs font-mono font-semibold text-zinc-900 bg-zinc-50 px-2 py-1 rounded">
                      {userData?.union?.membership_number || "—"}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-zinc-500 mb-1">Status</div>
                    <Badge
                      className={
                        userData?.union?.status === "active"
                          ? "bg-green-500 text-white text-xs"
                          : "bg-zinc-400 text-white text-xs"
                      }
                    >
                      {userData?.union?.status || "Unknown"}
                    </Badge>
                  </div>

                  <div>
                    <div className="text-xs text-zinc-500 mb-1">Category</div>
                    <div className="text-sm font-semibold text-zinc-900">
                      {userData?.union?.role || "—"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Industry Affiliations */}
            {/* <div className="p-5 border-b border-zinc-100">
                            <h4 className="text-xs uppercase font-bold text-zinc-400 tracking-wider mb-3">
                              Industry Affiliations
                            </h4>

                            <div className="flex flex-wrap gap-2">
                              {userData?.industry?.length ? (
                                userData.industry.map((i: string) => (
                                  <Badge
                                    key={i}
                                    variant="outline"
                                    className="bg-amber-50 border-amber-200 text-amber-700 text-xs"
                                  >
                                    {i}
                                  </Badge>
                                ))
                              ) : (
                                <span className="text-xs text-zinc-500">
                                  Not specified
                                </span>
                              )}
                            </div>
                          </div> */}
          </div>
        </section>
      )}
    </div>
  );
}
