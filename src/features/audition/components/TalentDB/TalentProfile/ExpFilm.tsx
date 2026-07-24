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
        month: p.month || "-", // safe fallback
        year: p.year || "-", // safe fallback
        status: p.status,
        image: p.image,
        link: p.project_link || null, // safe
      }));

      return acc;
    },
    {} as Record<string, any[]>,
  );

  // 3 dots per chip. Fill COUNT denotes level (not uniform colour); unfilled
  // dots use the base colour. Per the design ref:
  //   Basic         → 1 dot active (#90A1B9)
  //   Mid/Intermed. → 2 dots active (#2B7FFF)
  //   Expert/Prof.  → 3 dots active (#00BC7D)
  const DOT_BASE = "#CAD5E2";
  const levelToDots = (level?: string): string[] => {
    let active = 0;
    let active_color = DOT_BASE;
    switch ((level || "").toLowerCase()) {
      case "expert":
      case "professional":
        active = 3;
        active_color = "#00BC7D";
        break;
      case "mid":
      case "intermediate":
        active = 2;
        active_color = "#2B7FFF";
        break;
      case "basic":
        active = 1;
        active_color = "#90A1B9";
        break;
      default:
        active = 0;
    }
    return [0, 1, 2].map((i) => (i < active ? active_color : DOT_BASE));
  };

  const hasSpecialSkills =
    userData?.skills?.special_skills &&
    Object.values(userData.skills.special_skills).some(
      (arr: any) => Array.isArray(arr) && arr.length > 0,
    );

  const isCrew = String(userData?.user_type ?? "").toLowerCase() === "crew";

  // Key Skills & Competencies (crew) / Acting Techniques & Skills (cast) -
  // both stored on `experience.acting_level`.
  const actingSkills: any[] = Array.isArray(userData?.experience?.acting_level)
    ? userData.experience.acting_level
    : [];
  const hasActingSkills = actingSkills.length > 0;

  // Leveled lists from the Special Technical Skills & Talents card.
  const certifications: any[] = Array.isArray(userData?.skills?.certifications)
    ? userData.skills.certifications
    : [];
  const otherTechnical: any[] = Array.isArray(
    userData?.skills?.other_technical_skills,
  )
    ? userData.skills.other_technical_skills
    : [];

  // Software / equipment come back grouped by category
  // ([{ ..., softwares|equipments: [{ name, expertise_level }] }]); flatten.
  const flattenGrouped = (groups: any, innerKey: string): any[] => {
    if (!Array.isArray(groups)) return [];
    return groups.some((g: any) => Array.isArray(g?.[innerKey]))
      ? groups.flatMap((g: any) =>
          Array.isArray(g?.[innerKey]) ? g[innerKey] : [],
        )
      : groups;
  };
  const softwareItems = flattenGrouped(
    userData?.skills?.software_experience,
    "softwares",
  );
  const equipmentItems = flattenGrouped(
    userData?.equipments?.equipments,
    "equipments",
  );
  const otherSoftware = (userData?.skills?.other_software ?? "")
    .toString()
    .split(",")
    .map((s: string) => s.trim())
    .filter(Boolean);
  const otherEquipments = (userData?.equipments?.other_equipments ?? "")
    .toString()
    .split(",")
    .map((s: string) => s.trim())
    .filter(Boolean);

  const hasCertifications = certifications.length > 0;
  const hasOtherTechnical = otherTechnical.length > 0;
  const hasSoftware = softwareItems.length > 0 || otherSoftware.length > 0;
  const hasEquipment = equipmentItems.length > 0 || otherEquipments.length > 0;

  const hasEducation = userData?.qualification?.some(
    (edu: any) => edu?.qualification || edu?.college || edu?.year,
  );

  // Top-level `workshop` free-text from the cast/crew settings'
  // "Workshops, Training and Certifications" field.
  const workshopText = (userData?.workshop ?? "").trim();
  const hasWorkshop = !!workshopText;

  const showSection =
    hasSpecialSkills ||
    hasActingSkills ||
    hasCertifications ||
    hasOtherTechnical ||
    hasSoftware ||
    hasEquipment ||
    hasEducation ||
    hasWorkshop;

  const SkillChip = ({ name, level }: { name: string; level?: string }) => {
    const dots = levelToDots(level);

    return (
      <div className="inline-flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 rounded-[10px] max-h-8 bg-white shadow-sm">
        <span className="text-[14px] text-slate-900 font-semibold">{name}</span>
        <div className="flex items-center gap-0.5">
          {dots.map((color, i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: color }}
            />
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
                              {/* <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 font-semibold text-[10px] gap-1 px-2 py-0.5 border-none ml-2">
                                <Award className="w-3 h-3" />
                                National Film Award
                              </Badge> */}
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

          <div className="mt-4 flex flex-col lg:flex-row gap-6">
            {/* Special Skills & Talents */}
            <div className="w-full lg:w-105 shrink-0">
              <div className="border border-slate-200 rounded-2xl bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                  <h4 className="text-[19px] font-bold text-slate-900">
                    Special Skills & Talents
                  </h4>
                </div>

                <div className="p-6 space-y-6">
                  {/* Key Skills & Competencies (crew) / Acting Techniques &
                      Skills (cast) - sourced from experience.acting_level. */}
                  {hasActingSkills && (
                    <div>
                      <h5 className="text-[14px] font-bold text-slate-400 mb-3 tracking-wide">
                        {isCrew
                          ? "Key Skills & Competencies"
                          : "Acting Techniques & Skills"}
                      </h5>
                      <div className="flex flex-wrap gap-3">
                        {actingSkills.map((skill: any, i: number) => (
                          <SkillChip
                            key={i}
                            name={skill.name}
                            level={skill.experience}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {SKILL_SECTIONS.map(({ key, label }) =>
                    userData?.skills?.special_skills?.[key]?.length ? (
                      <div key={key}>
                        <h5 className="text-[14px] font-bold text-slate-400 mb-3 tracking-wide">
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

                  {/* Certifications & Licenses (leveled) */}
                  {hasCertifications && (
                    <div>
                      <h5 className="text-[14px] font-bold text-slate-400 mb-3 tracking-wide">
                        Certifications & Licenses
                      </h5>
                      <div className="flex flex-wrap gap-3">
                        {certifications.map((skill: any, i: number) => (
                          <SkillChip
                            key={i}
                            name={skill.name}
                            level={skill.experience}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Other Technical Skills (leveled) */}
                  {hasOtherTechnical && (
                    <div>
                      <h5 className="text-[14px] font-bold text-slate-400 mb-3 tracking-wide">
                        Other Technical Skills
                      </h5>
                      <div className="flex flex-wrap gap-3">
                        {otherTechnical.map((skill: any, i: number) => (
                          <SkillChip
                            key={i}
                            name={skill.name}
                            level={skill.experience}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Technical Skills & Software Proficiency */}
                  {hasSoftware && (
                    <div>
                      <h5 className="text-[14px] font-bold text-slate-400 mb-3 tracking-wide">
                        Software Proficiency
                      </h5>
                      <div className="flex flex-wrap gap-3">
                        {softwareItems.map((sw: any, i: number) => (
                          <SkillChip
                            key={`sw-${i}`}
                            name={sw.name}
                            level={sw.expertise_level}
                          />
                        ))}
                        {otherSoftware.map((name: string, i: number) => (
                          <SkillChip key={`sw-other-${i}`} name={name} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Equipment & Gear */}
                  {hasEquipment && (
                    <div>
                      <h5 className="text-[14px] font-bold text-slate-400 mb-3 tracking-wide">
                        Equipment & Gear
                      </h5>
                      <div className="flex flex-wrap gap-3">
                        {equipmentItems.map((eq: any, i: number) => (
                          <SkillChip
                            key={`eq-${i}`}
                            name={eq.name}
                            level={eq.expertise_level}
                          />
                        ))}
                        {otherEquipments.map((name: string, i: number) => (
                          <SkillChip key={`eq-other-${i}`} name={name} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Skill Legend - partial-fill dots per level, matching
                      the chip rendering above (fill count = level). */}
                  <div className="flex items-center justify-end gap-6 text-[13px] text-slate-500 pt-5 border-t border-slate-100 font-bold">
                    <span>Level:</span>
                    <div className="flex items-center gap-1.5">
                      <div className="flex gap-0.5">
                        {levelToDots("Expert").map((color, i) => (
                          <div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      Expert
                    </div>
                    <span className="text-slate-300">|</span>
                    <div className="flex items-center gap-1.5">
                      <div className="flex gap-0.5">
                        {levelToDots("Mid").map((color, i) => (
                          <div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      Mid
                    </div>
                    <span className="text-slate-300">|</span>
                    <div className="flex items-center gap-1.5">
                      <div className="flex gap-0.5">
                        {levelToDots("Basic").map((color, i) => (
                          <div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      Basic
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Education Details - single card, two stacked sections:
                the education timeline and (when present) a Workshops &
                Certificate block sharing the same card. Hidden entirely when
                the talent has neither education nor workshop data. */}
            {(hasEducation || hasWorkshop) && (
            <div className="w-full lg:w-[273px] shrink-0">
              <div className="border border-slate-200 rounded-2xl bg-white shadow-sm h-full overflow-hidden">
                {/* Section 1 - Education Details */}
                {hasEducation && (
                <>
                <div className="px-6 py-4 border-b border-slate-100">
                  <h4 className="text-[19px] font-bold text-slate-900">
                    Education Details
                  </h4>
                </div>

                <div className="p-6">
                  <div className="space-y-6 relative before:absolute before:left-1 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                  {userData?.qualification
                    ?.filter((edu: any) => edu?.qualification || edu?.college || edu?.year)
                    .map((edu: any, index: number) => (
                      <div key={edu.id || index} className="flex gap-6 relative">
                        <div className="flex-shrink-0 z-10">
                          <div
                            className={`w-2.5 h-2.5 rounded-full mt-1.5 ${
                              index === 0
                                ? "bg-[#007FFF]"
                                : "border-2 border-slate-300 bg-white"
                            }`}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-[16px] text-slate-900 leading-tight mb-1.5">
                            {edu.qualification || "Qualification N/A"}
                          </div>
                          <div className="text-[14px] text-slate-500 font-medium mb-1.5">
                            {edu.college || "Institution N/A"}
                          </div>
                          <div className="text-[13px] text-slate-400 font-bold">
                            {edu.year || "Year N/A"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                </>
                )}

                {/* Section 2 - Workshops & Certificate (same card) */}
                {hasWorkshop && (
                  <>
                    <div className="px-6 py-4 border-b border-slate-100">
                      <h4 className="text-[19px] font-bold text-slate-900">
                        Workshops &amp; Certificate
                      </h4>
                    </div>
                    <div className="px-6 py-5">
                      <p className="text-[14px] text-slate-600 leading-relaxed whitespace-pre-line">
                        {workshopText}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
