import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Award, Briefcase, ExternalLink, Star, Film, Brain, Bookmark } from "lucide-react";
import {
  EXPERIENCE_FIELDS,
  getLanguages,
  LANGUAGE_LEVEL_MAP,
  SKILL_SECTIONS,
} from "../constants";
import Image from "next/image";

export default function ExpFilm({ userData }: any) {
  const normalizedFilmography = (userData?.filmography || []).reduce(
    (acc: any, group: any) => {
      const code = group.category?.code;

      acc[code] = group.projects.map((p: any) => ({
        id: p.id,
        title: p.project_title,
        role: p.character_name,
        projectType: group.category.name,
        productionHouse: p.production,
        month: p.month || "—", // safe fallback
        year: p.year || "—", // safe fallback
        status: p.status,
        image: p.image,
        link: p.project_link || null, // safe
      }));

      return acc;
    },
    {} as Record<string, any[]>,
  );

  // 3 dots per chip, colored uniformly by level (matches design ref —
  // colour denotes level, not fill count):
  //   Expert        → emerald
  //   Mid/Intermed. → blue
  //   Basic         → zinc
  //   default/none  → light zinc
  const levelToDots = (level?: string) => {
    switch (level) {
      case "Expert":
        return ["bg-emerald-500", "bg-emerald-500", "bg-emerald-500"];
      case "Mid":
      case "Intermediate":
        return ["bg-blue-500", "bg-blue-500", "bg-blue-500"];
      case "Basic":
        return ["bg-zinc-300", "bg-zinc-300", "bg-zinc-300"];
      default:
        return ["bg-zinc-200", "bg-zinc-200", "bg-zinc-200"];
    }
  };

  const hasSpecialSkills =
    userData?.skills?.special_skills &&
    Object.values(userData.skills.special_skills).some(
      (arr: any) => Array.isArray(arr) && arr.length > 0,
    );

  const hasEducation = userData?.qualification?.some(
    (edu: any) => edu?.qualification || edu?.college || edu?.year,
  );

  const showSection = hasSpecialSkills || hasEducation;

  const SkillChip = ({ name, level }: { name: string; level?: string }) => {
    const dots = levelToDots(level);

    return (
      <div className="inline-flex items-center gap-2.5 px-3.5 py-2 border border-zinc-300 rounded-[14px] bg-white shadow-sm">
        <span className="text-[13px] text-zinc-900 font-bold">{name}</span>
        <div className="flex items-center gap-0.5">
          {dots.map((cls, i) => (
            <div key={i} className={`w-1.5 h-1.5 rounded-full ${cls}`} />
          ))}
        </div>
      </div>
    );
  };

  const filmographyTabs = (userData?.filmography || []).map((group: any) => ({
    value: group.category.code, // e.g. "feature_film"
    label: group.category.name, // e.g. "Feature Film"
  }));

  const defaultTab = filmographyTabs?.[0]?.value;

  return (
    <div className="space-y-10">
      {/* Filmography */}
      {userData?.filmography?.length > 0 && (
        <section id="filmography">
          <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
            <Film className="w-5 h-5 text-zinc-700" />
            Filmography
          </h3>

          <Card className="border-zinc-300 shadow-sm overflow-hidden mt-4 rounded-xl">
            <Tabs defaultValue={defaultTab} className="w-full">
              <div className="bg-zinc-50 border-b border-zinc-200 px-6">
                <TabsList className="h-14 bg-transparent w-full justify-start gap-8 p-0">
                  {filmographyTabs.map((tab: any) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-[#007FFF] data-[state=active]:bg-transparent px-0 font-bold text-zinc-400 data-[state=active]:text-[#007FFF] shadow-none text-sm transition-all"
                    >
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <CardContent className="p-4">
                {filmographyTabs.map((tab: any) => (
                  <TabsContent
                    key={tab.value}
                    value={tab.value}
                    className="m-0 space-y-3"
                  >
                    {normalizedFilmography?.[tab.value]?.length ? (
                      normalizedFilmography[tab.value].map((p: any) => (
                        <div
                          key={p.id}
                          className="group flex items-center p-4 bg-white border border-zinc-300 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
                        >
                          {/* DATE */}
                          <div className="flex flex-col items-start min-w-28 border-r border-zinc-100 mr-6">
                            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest mb-1">
                              {p.month}
                            </span>
                            <span className="text-3xl font-bold text-zinc-900 leading-none">
                              {p.year}
                            </span>
                          </div>

                          {/* INFO */}
                          <div className="flex-1 min-w-0 mr-6">
                            <h3 className="text-xl font-bold text-zinc-900 mb-1 truncate">
                              {p.title}
                            </h3>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-sm font-medium text-zinc-500">
                                {p.role}
                              </span>
                              <span className="text-zinc-300">•</span>
                              <span className="text-sm font-medium text-zinc-500">
                                {p.projectType}
                              </span>
                              <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 font-semibold text-[10px] gap-1 px-2 py-0.5 border-none ml-2">
                                <Award className="w-3 h-3" />
                                National Film Award
                              </Badge>
                            </div>
                          </div>

                          {/* PRODUCTION & STATUS */}
                          <div className="flex flex-col items-end min-w-40 mr-8 text-right">
                            <span className="text-[15px] font-bold text-zinc-900 mb-0.5">
                              {p.productionHouse}
                            </span>
                            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide mb-2">
                              {p.status || "Completed"}
                            </span>
                            {p.link && (
                              <a
                                href={p.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 text-[13px] font-bold text-[#007FFF] hover:underline"
                              >
                                Watch <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>

                          {/* IMAGE */}
                          <div className="h-20 w-32 rounded-[14px] overflow-hidden border border-zinc-100 flex-shrink-0">
                            <Image
                              src={p.image || "/avatar-placeholder.png"}
                              alt={p.title}
                              width={128}
                              height={80}
                              className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-12 text-center text-sm text-zinc-500 bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
                        No {tab.label.toLowerCase()} records found.
                      </div>
                    )}
                  </TabsContent>
                ))}
              </CardContent>
            </Tabs>
          </Card>
        </section>
      )}

      {/* Combined Experience, Education & Skills */}
      {showSection && (
        <section id="experience">
          <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-zinc-700" />
            Knowledge, Skills & Educational
          </h3>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Special Skills & Talents */}
            <div className="lg:col-span-8">
              <div className="border border-zinc-300 rounded-2xl bg-white shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-zinc-100">
                  <h4 className="text-[19px] font-bold text-zinc-900">
                    Special Skills & Talents
                  </h4>
                </div>

                <div className="p-8 space-y-8">
                  {SKILL_SECTIONS.map(({ key, label }) =>
                    userData?.skills?.special_skills?.[key]?.length ? (
                      <div key={key}>
                        <h5 className="text-[14px] font-bold text-zinc-400 mb-4 tracking-wide">
                          {label}
                        </h5>
                        <div className="flex flex-wrap gap-3">
                          {userData.skills.special_skills[key].map(
                            (skill: any, i: number) => (
                              <SkillChip
                                key={i}
                                name={skill.name}
                                level={skill.experience}
                              />
                            ),
                          )}
                        </div>
                      </div>
                    ) : null,
                  )}

                  {/* Skill Legend — 3 same-color dots per level, matches
                      the chip rendering above. */}
                  <div className="flex items-center justify-center gap-6 text-[13px] text-zinc-500 pt-6 border-t border-zinc-100 font-bold">
                    <span>Level:</span>
                    <div className="flex items-center gap-1.5">
                      <div className="flex gap-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      </div>
                      Expert
                    </div>
                    <span className="text-zinc-300">|</span>
                    <div className="flex items-center gap-1.5">
                      <div className="flex gap-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      </div>
                      Mid
                    </div>
                    <span className="text-zinc-300">|</span>
                    <div className="flex items-center gap-1.5">
                      <div className="flex gap-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
                      </div>
                      Basic
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Education Details */}
            <div className="lg:col-span-4">
              <div className="border border-zinc-300 rounded-2xl bg-white shadow-sm p-8 h-full">
                <h4 className="text-[19px] font-bold text-zinc-900 mb-8">
                  Education Details
                </h4>

                <div className="space-y-8 relative before:absolute before:left-[4px] before:top-2 before:bottom-2 before:w-[1px] before:bg-zinc-100">
                  {userData?.qualification
                    ?.filter((edu: any) => edu?.qualification || edu?.college || edu?.year)
                    .map((edu: any, index: number) => (
                      <div key={edu.id || index} className="flex gap-6 relative">
                        <div className="flex-shrink-0 z-10">
                          <div
                            className={`w-2.5 h-2.5 rounded-full mt-1.5 ${
                              index === 0
                                ? "bg-[#007FFF]"
                                : "border-2 border-zinc-300 bg-white"
                            }`}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-[16px] text-zinc-900 leading-tight mb-1.5">
                            {edu.qualification || "Qualification N/A"}
                          </div>
                          <div className="text-[14px] text-zinc-500 font-medium mb-1.5">
                            {edu.college || "Institution N/A"}
                          </div>
                          <div className="text-[13px] text-zinc-400 font-bold">
                            {edu.year || "Year N/A"}
                          </div>
                        </div>
                      </div>
                    ))}
                  {(!userData?.qualification || userData.qualification.length === 0) && (
                    <div className="text-zinc-400 text-sm italic">No education details provided.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
