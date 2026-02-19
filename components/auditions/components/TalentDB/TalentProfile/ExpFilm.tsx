import React from "react";
import { Card, CardContent } from "../../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { Badge } from "../../ui/badge";
import { Award, Briefcase, Star } from "lucide-react";
import {
  EXPERIENCE_FIELDS,
  getLanguages,
  LANGUAGE_LEVEL_MAP,
} from "../constants";

export default function ExpFilm({ userData }: any) {
  return (
    <div className="space-y-10">
      {/* Filmography */}
      <section id="filmography">
        <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
          Filmography
        </h3>

        <Card className="border-slate-200 shadow-sm overflow-hidden mt-3">
          <Tabs defaultValue="feature" className="w-full">
            <div className="bg-slate-50/50 border-b px-4">
              <TabsList className="h-12 bg-transparent w-full justify-start gap-6 p-0">
                <TabsTrigger
                  value="feature"
                  className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-slate-900 data-[state=active]:bg-transparent px-0 font-medium text-slate-500 data-[state=active]:text-slate-900 shadow-none"
                >
                  Feature Film
                </TabsTrigger>
                <TabsTrigger
                  value="tv"
                  className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-slate-900 data-[state=active]:bg-transparent px-0 font-medium text-slate-500 data-[state=active]:text-slate-900 shadow-none"
                >
                  Television
                </TabsTrigger>
                <TabsTrigger
                  value="theater"
                  className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-slate-900 data-[state=active]:bg-transparent px-0 font-medium text-slate-500 data-[state=active]:text-slate-900 shadow-none"
                >
                  Theater
                </TabsTrigger>
                <TabsTrigger
                  value="shorts"
                  className="h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-slate-900 data-[state=active]:bg-transparent px-0 font-medium text-slate-500 data-[state=active]:text-slate-900 shadow-none"
                >
                  Short Film
                </TabsTrigger>
              </TabsList>
            </div>

            <CardContent className="p-0">
              {/* Feature Films */}
              <TabsContent value="feature" className="m-0">
                <div className="max-h-[280px] overflow-y-auto">
                  <div className="divide-y border-slate-100">
                    {userData?.filmography?.length ? (
                      userData.filmography.map((film: any, i: number) => (
                        <div
                          key={i}
                          className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors"
                        >
                          <div>
                            <div className="font-medium text-slate-900 text-sm">
                              {film.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {film.role} • {film.department}
                              {film?.awards?.length
                                ? ` • ${film.awards[0]}`
                                : ""}
                            </div>
                          </div>
                          <Badge
                            variant="secondary"
                            className="font-mono text-[10px] bg-slate-100 text-slate-500 border-slate-200 shadow-none"
                          >
                            {film.year}
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-sm text-slate-500">
                        No feature films added yet
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Television */}
              <TabsContent value="tv" className="m-0">
                <div className="max-h-[280px] overflow-y-auto">
                  <div className="divide-y border-slate-100">
                    {userData?.tv?.length ? (
                      userData.tv.map((show: any, i: number) => (
                        <div
                          key={i}
                          className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors"
                        >
                          <div>
                            <div className="font-medium text-slate-900 text-sm">
                              {show.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {show.role} • {show.department}
                              {show?.awards?.length
                                ? ` • ${show.awards[0]}`
                                : ""}
                            </div>
                          </div>
                          <Badge
                            variant="secondary"
                            className="font-mono text-[10px] bg-slate-100 text-slate-500 border-slate-200 shadow-none"
                          >
                            {show.year}
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-sm text-slate-500">
                        No TV credits yet
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Theater */}
              <TabsContent value="theater" className="m-0">
                <div className="max-h-[280px] overflow-y-auto">
                  <div className="divide-y border-slate-100">
                    {userData?.theater?.length ? (
                      userData.theater.map((play: any, i: number) => (
                        <div
                          key={i}
                          className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors"
                        >
                          <div>
                            <div className="font-medium text-slate-900 text-sm">
                              {play.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {play.role} • {play.venue}
                              {play?.awards?.length
                                ? ` • ${play.awards[0]}`
                                : ""}
                            </div>
                          </div>
                          <Badge
                            variant="secondary"
                            className="font-mono text-[10px] bg-slate-100 text-slate-500 border-slate-200 shadow-none"
                          >
                            {play.year}
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-sm text-slate-500">
                        No theater credits yet
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Short Films */}
              <TabsContent value="shorts" className="m-0">
                <div className="max-h-[280px] overflow-y-auto">
                  <div className="divide-y border-slate-100">
                    {userData?.shorts?.length ? (
                      userData.shorts.map((film: any, i: number) => (
                        <div
                          key={i}
                          className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors"
                        >
                          <div>
                            <div className="font-medium text-slate-900 text-sm">
                              {film.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {film.role} • {film.note}
                              {film?.awards?.length
                                ? ` • ${film.awards[0]}`
                                : ""}
                            </div>
                          </div>
                          <Badge
                            variant="secondary"
                            className="font-mono text-[10px] bg-slate-100 text-slate-500 border-slate-200 shadow-none"
                          >
                            {film.year}
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-sm text-slate-500">
                        No short films yet
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </section>

      {/* Combined Experience, Education & Skills */}
      <section id="experience">
        <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
          Experience, Education & Skills
        </h3>

        {/* Experience & Education Cards */}
        <div className="mt-3 grid grid-cols-2 gap-6">
          {/* Professional Experience Card */}
          <div className="border border-zinc-200 rounded-lg p-5 bg-white">
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className="w-5 h-5 text-orange-500" />
              <h4 className="text-base font-bold text-zinc-900">
                Professional Experience
              </h4>
            </div>

            <div className="space-y-4">
              {/* Years & Level */}
              {EXPERIENCE_FIELDS.map((field) => {
                const value = field.get(userData);

                if (!value) return null;

                return (
                  <div
                    key={field.key}
                    className="flex items-center justify-between pb-3 border-b border-zinc-100"
                  >
                    <span className="text-sm text-zinc-600">{field.label}</span>

                    {field.isBadge ? (
                      <Badge className={field.badgeClass}>{value}</Badge>
                    ) : (
                      <span className="text-sm font-bold text-zinc-900">
                        {value}
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Languages */}
              {getLanguages(userData)?.length > 0 && (
                <div>
                  <div className="text-sm text-zinc-600 mb-3">Languages</div>

                  <div className="flex flex-wrap gap-2">
                    {getLanguages(userData).map(
                      (lang: { name: string; level: string }, i: number) => (
                        <div
                          key={i}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-zinc-200 rounded-[14px]"
                        >
                          <span className="font-bold text-zinc-900 text-[12px]">
                            {lang.name}
                          </span>

                          <span className="text-zinc-300 text-[10px]">|</span>

                          <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                            {LANGUAGE_LEVEL_MAP[lang.level] ||
                              lang.level?.toUpperCase()}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Education Details Card */}
          <div className="border border-zinc-200 rounded-lg p-5 bg-white">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-[#007FFF]" />
              <h4 className="text-base font-bold text-zinc-900">
                Education Details
              </h4>
            </div>

            <div className="space-y-5">
              <div className="flex gap-3">
                <div className="flex-shrink-0 mt-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#007FFF]"></div>
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[15px] text-zinc-900 mb-1">
                    Master of Arts in Film
                  </div>
                  <div className="text-sm text-zinc-600 mb-1">
                    Film and Television Institute of India
                  </div>
                  <div className="text-xs text-zinc-500">2018 - 2020</div>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 mt-1.5">
                  <div className="w-2 h-2 rounded-full bg-zinc-400"></div>
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[15px] text-zinc-900 mb-1">
                    Bachelor of Arts
                  </div>
                  <div className="text-sm text-zinc-600 mb-1">
                    University of Mumbai
                  </div>
                  <div className="text-xs text-zinc-500">2015 - 2018</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Special Skills & Talents */}
        {userData?.skills?.special_skills && (
          <div className="mt-6 border border-zinc-200 rounded-lg p-5 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-purple-500" />
                <h4 className="text-base font-bold text-zinc-900">
                  Special Skills & Talents
                </h4>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-zinc-500">Level:</span>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <span className="ml-1 text-zinc-700">Expert</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                  <span className="ml-1 text-zinc-700">Mid</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                  <span className="ml-1 text-zinc-700">Basic</span>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              {/* Acting Techniques & Skills */}
              <div>
                <div className="text-sm font-bold text-zinc-900 mb-3">
                  Acting Techniques & Skills
                </div>
                <div className="flex flex-wrap gap-2">
                  {userData?.skills?.map((skill: any, i: any) => (
                    <div
                      key={i}
                      className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white"
                    >
                      <span className="text-[12px] text-zinc-900 font-bold font-normal">
                        {skill}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dance Styles */}
              <div>
                <div className="text-sm font-bold text-zinc-900 mb-3">
                  Dance Styles
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Contemporary
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">Hip-Hop</span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">Ballet</span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Bharatanatyam
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Musical Instruments */}
              <div>
                <div className="text-sm font-bold text-zinc-900 mb-3">
                  Musical Instruments
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">Piano</span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">Guitar</span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">Flute</span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technical Skills */}
              <div>
                <div className="text-sm font-bold text-zinc-900 mb-3">
                  Technical Skills
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      DI Colourist
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Photography
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Basic Editing
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Sound Design
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Other Special Skills */}
              <div>
                <div className="text-sm font-bold text-zinc-900 mb-3">
                  Other Special Skills
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Martial Arts
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Horse Riding
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Accent Coaching
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                    <span className="text-[12px] text-zinc-900">
                      Stunt Work
                    </span>
                    <div className="flex items-center gap-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
