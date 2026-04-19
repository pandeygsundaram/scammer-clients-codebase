import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Award, Briefcase, ExternalLink, Star } from "lucide-react";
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

  const levelToDots = (level?: string) => {
    switch (level) {
      case "Expert":
        return ["bg-emerald-500", "bg-emerald-500", "bg-emerald-500"];
      case "Mid":
      case "Intermediate":
        return ["bg-blue-500", "bg-blue-500", "bg-zinc-200"];
      case "Basic":
      default:
        return ["bg-zinc-300", "bg-zinc-200", "bg-zinc-200"];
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
      <div className="inline-flex items-center gap-2 px-2.5 py-1 border-2 border-black border-zinc-200 rounded-full bg-white">
        <span className="text-[12px] text-zinc-900 font-semibold">{name}</span>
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
      {userData?.filmography.length > 0 && (
        <section id="filmography">
          <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
            Filmography
          </h3>

          <Card className="border-slate-200 shadow-sm overflow-hidden mt-3">
            <Tabs defaultValue={defaultTab} className="w-full">
              <div className="bg-slate-50/50 border-b px-4">
                <TabsList className="h-12 bg-transparent w-full justify-start gap-6 p-0">
                  {filmographyTabs.map((tab: any) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-slate-900 data-[state=active]:bg-transparent px-0 font-medium text-slate-500 data-[state=active]:text-slate-900 shadow-none"
                    >
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <CardContent className="p-0 pb-0">
                {filmographyTabs.map((tab: any) => (
                  <TabsContent
                    key={tab.value}
                    value={tab.value}
                    className="m-0"
                  >
                    <div className="max-h-[280px] overflow-y-auto">
                      <div className="space-y-3 pt-0 p-2">
                        {normalizedFilmography?.[tab.value]?.length ? (
                          normalizedFilmography[tab.value].map((p: any) => (
                            <div
                              key={p.id}
                              className="group flex items-center p-2.5 bg-white border border-zinc-200 rounded-lg shadow-sm hover:shadow-md transition-all"
                            >
                              {/* DATE */}
                              <div className="flex flex-col items-center min-w-20 pr-5 pl-3 border-r border-zinc-100">
                                <span className="text-[10px] text-center font-bold text-zinc-400 uppercase tracking-wider">
                                  {p.month}
                                </span>
                                <span className="text-xl font-semibold text-zinc-900 leading-none">
                                  {p.year}
                                </span>
                              </div>

                              {/* INFO */}
                              <div className="flex-1 px-6">
                                <h3 className="text-lg font-semibold text-zinc-900 group-hover:text-[#007FFF] transition-colors">
                                  {p.title}
                                </h3>
                                <div className="flex flex-wrap font-medium text-sm items-center gap-x-1">
                                  <p className="text-zinc-500">
                                    {p.projectType}
                                  </p>
                                  <span className="text-gray-500 text-sm">
                                    •
                                  </span>
                                  <p className="text-zinc-500">{p.role}</p>
                                </div>
                              </div>

                              {/* META */}
                              <div className="flex items-center mr-6">
                                <div className="text-right flex flex-col items-end">
                                  <span className="block text-xs font-semibold text-zinc-900 leading-tight">
                                    {p.productionHouse}
                                  </span>
                                  <span className="block text-[10px] text-zinc-400 font-medium uppercase tracking-wide mt-1">
                                    {p.status}
                                  </span>

                                  {p.link ? (
                                    <a
                                      href={p.link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-1.5 mt-1.5 text-xs font-medium text-[#007FFF] hover:text-[#0066CC] transition-colors group/link"
                                    >
                                      <span>Watch</span>
                                      <ExternalLink className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5" />
                                    </a>
                                  ) : null}
                                </div>
                              </div>

                              {/* IMAGE */}
                              <div className="h-16 w-24 rounded-lg overflow-hidden border border-zinc-100">
                                <Image
                                  src={p.image || "/avatar-placeholder.png"}
                                  alt={p.title}
                                  width={112}
                                  height={112}
                                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="p-6 text-center text-sm text-slate-500">
                            No {tab.label.toLowerCase()} added yet
                          </div>
                        )}
                      </div>
                    </div>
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
          <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
            Knowledge, Skills & Educational
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-6">
            {/* Special Skills & Talents */}
            {hasSpecialSkills && (
              <div className="border border-slate-200 rounded-lg bg-white shadow-sm">
                {userData?.skills?.special_skills &&
                  Object.keys(userData.skills.special_skills).length > 0 && (
                    <div className="border border-slate-200 rounded-lg bg-white shadow-sm">
                      {/* Header */}
                      <div className="px-5 pt-4 pb-2 border-b border-slate-200">
                        <div className="flex items-center gap-2">
                          <Star className="w-5 h-5 text-purple-500" />
                          <h4 className="text-base font-semibold text-slate-900">
                            Special Skills & Talents
                          </h4>
                        </div>
                      </div>

                      <div className="p-5 space-y-4 items-center">
                        {/* Skill Sections */}
                        {SKILL_SECTIONS.map(({ key, label }) =>
                          userData?.skills?.special_skills?.[key]?.length ? (
                            <div key={key}>
                              {/* Section Title */}
                              <h5 className="text-[12px] font-semibold text-[rgb(144,161,185)] mb-2">
                                {label}
                              </h5>

                              {/* Skills */}
                              <div className="flex flex-wrap gap-1.5">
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

                        {/* Skill Legend */}
                        <div className="flex items-center justify-center gap-3 text-xs text-slate-600 pt-4 border-t border-slate-200">
                          <span className="font-medium text-slate-700">
                            Level:
                          </span>

                          {/* Expert */}
                          <div className="flex items-center gap-1">
                            <div className="flex gap-0.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            </div>
                            <span className="ml-1">Expert</span>
                          </div>

                          {/* Mid */}
                          <div className="flex items-center gap-1">
                            <div className="flex gap-0.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                            </div>
                            <span className="ml-1">Mid</span>
                          </div>

                          {/* Basic */}
                          <div className="flex items-center gap-1">
                            <div className="flex gap-0.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                            </div>
                            <span className="ml-1">Basic</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
              </div>
            )}

            {/* Education Details Card */}
            {hasEducation && (
              <div className="border border-zinc-200 rounded-lg p-5 bg-white">
                {userData?.qualification.length > 0 && (
                  <div className="border border-zinc-200 rounded-lg p-5 bg-white">
                    <div className="flex items-center gap-2 mb-4">
                      <Award className="w-5 h-5 text-[#007FFF]" />
                      <h4 className="text-base font-bold text-zinc-900">
                        Education Details
                      </h4>
                    </div>

                    <div className="space-y-5">
                      {userData?.qualification
                        ?.filter(
                          (edu: any) =>
                            edu?.qualification || edu?.college || edu?.year,
                        )
                        .map((edu: any, index: any) => (
                          <div key={edu.id || index} className="flex gap-3">
                            <div className="flex-shrink-0 mt-1.5">
                              <div
                                className={`w-2 h-2 rounded-full ${
                                  index === 0 ? "bg-[#007FFF]" : "bg-zinc-400"
                                }`}
                              ></div>
                            </div>

                            <div className="flex-1">
                              <div className="font-bold text-[15px] text-zinc-900 mb-1">
                                {edu.qualification || "—"}
                              </div>

                              <div className="text-sm text-zinc-600 mb-1">
                                {edu.college || "—"}
                              </div>

                              <div className="text-xs text-zinc-500">
                                {edu.year || "—"}
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
