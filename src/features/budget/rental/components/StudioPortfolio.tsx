"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Star,
  MapPin,
  Award,
  Music,
  Calendar,
  Play,
  ExternalLink,
  Globe,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageWithFallback } from "./ImageWithFallback";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface StudioPortfolioProps {
  product: any;
  onBack: () => void;
}

export function StudioPortfolio({ product, onBack }: StudioPortfolioProps) {
  const [activeTab, setActiveTab] = useState("projects");
  const isDI = product.subType === "DI/Color";

  const audioProjects = [
    {
      title: "RRR",
      role: "Full Sound Design & Mixing",
      year: "2022",
      image:
        "https://images.unsplash.com/photo-1761948245185-fc300ad20316?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlciUyMGFjdGlvbnxlbnwxfHx8fDE3NjUxODgzNDd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      description:
        "Complete Dolby Atmos mixing for the global blockbuster. Handled over 2000 tracks of audio including complex action sequences.",
      tags: ["Feature Film", "Dolby Atmos", "Action"],
    },
    {
      title: "KGF Chapter 2",
      role: "Dubbing & SFX",
      year: "2022",
      image:
        "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=1000&auto=format&fit=crop",
      description:
        "Managed multi-language dubbing coordination for 5 languages. Created signature sound effects for high-octane sequences.",
      tags: ["Feature Film", "Multi-Language", "Sound Design"],
    },
    {
      title: "Coke Studio Season 14",
      role: "Live Recording",
      year: "2023",
      image:
        "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=1000&auto=format&fit=crop",
      description:
        "Primary recording facility for the season's hit tracks. Provided vintage microphone collection and analog preamps.",
      tags: ["Music", "Live Recording", "TV"],
    },
  ];

  const diProjects = [
    {
      title: "Kalki 2898 AD",
      role: "DI & Color Grading",
      year: "2024",
      image:
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1080&auto=format&fit=crop",
      description:
        "Handled the complete color pipeline for this futuristic epic. Created distinct look vocabularies for different time periods and worlds.",
      tags: ["Feature Film", "HDR", "VFX Heavy"],
    },
    {
      title: "Jawan",
      role: "Color Grading",
      year: "2023",
      image:
        "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1080&auto=format&fit=crop",
      description:
        "Delivered high-contrast, stylized looks for high-octane action sequences. Worked closely with the DP to enhance the visual narrative.",
      tags: ["Feature Film", "Action", "Blockbuster"],
    },
    {
      title: "Made in Heaven S2",
      role: "Series Grading",
      year: "2023",
      image:
        "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=1080&auto=format&fit=crop",
      description:
        "Maintained consistent visual tone across 7 episodes. Focused on rich skin tones and luxurious interior aesthetics.",
      tags: ["Web Series", "Drama", "4K HDR"],
    },
  ];

  const projects = isDI ? diProjects : audioProjects;

  const audioAwards = [
    {
      title: "Best Sound Mixing",
      org: "National Film Awards",
      year: "2023",
      project: "RRR",
    },
    {
      title: "Excellence in Audio Post",
      org: "IRA Awards",
      year: "2022",
      project: "KGF 2",
    },
    {
      title: "Studio of the Year",
      org: "Pro Sound Middle East",
      year: "2021",
      project: "Overall",
    },
  ];

  const diAwards = [
    {
      title: "Best Colorist",
      org: "National Film Awards",
      year: "2023",
      project: "Kalki 2898 AD",
    },
    {
      title: "Outstanding Color Grading",
      org: "Apollo Awards",
      year: "2022",
      project: "Jawan",
    },
    {
      title: "Best Visual Style",
      org: "OTT Awards",
      year: "2023",
      project: "Made in Heaven",
    },
  ];

  const awards = isDI ? diAwards : audioAwards;

  const audioTeam = [
    {
      name: "Arjun Reddy",
      role: "Chief Sound Engineer",
      exp: "15+ Years",
      image:
        "https://images.unsplash.com/photo-1543060797-19e2654eb1b0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb3VuZCUyMGVuZ2luZWVyJTIwd29ya2luZ3xlbnwxfHx8fDE3NjUyMjE5NDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      name: "Sarah Khan",
      role: "Studio Manager",
      exp: "8+ Years",
      image:
        "https://images.unsplash.com/photo-1641077818264-e09d3b9b4d3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWNvcmRpbmclMjBzdHVkaW8lMjB0ZWFtfGVufDF8fHx8MTc2NTI1NDU4OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
  ];

  const diTeam = [
    {
      name: "Rohan Sharma",
      role: "Senior Colorist",
      exp: "12+ Years",
      image:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1080&auto=format&fit=crop",
    },
    {
      name: "Anita Roy",
      role: "DI Producer",
      exp: "10+ Years",
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1080&auto=format&fit=crop",
    },
  ];

  const team = isDI ? diTeam : audioTeam;

  return (
    <div className="min-h-screen bg-white font-sans animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header / Cover */}
      <div className="relative h-[300px] bg-zinc-900 overflow-hidden">
        <ImageWithFallback
          src={product.image}
          alt="Cover"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

        <div className="absolute top-6 left-6 z-10">
          <Button
            variant="secondary"
            className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border-none gap-2 rounded-full"
            onClick={onBack}
          >
            <ArrowLeft className="h-4 w-4" /> Back to Booking
          </Button>
        </div>

        <div className="absolute bottom-8 left-6 md:left-12 right-6">
          <div className="max-w-4xl">
            <div className="flex items-center gap-3 mb-3">
              <Badge className="bg-amber-500 text-black border-none font-bold">
                Premium Partner
              </Badge>
              <div className="flex items-center gap-1 text-amber-400 font-bold text-sm">
                <Star className="h-4 w-4 fill-amber-400" /> {product.rating}
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              {product.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-zinc-300 text-sm">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {product.location}
              </span>
              <span className="hidden md:inline">•</span>
              <span className="flex items-center gap-1">
                <Globe className="h-4 w-4" /> www.amstudios.in
              </span>
              <span className="hidden md:inline">•</span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" /> Est. 2010
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1200px] mx-auto p-6 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl border border-zinc-100 min-h-[600px] p-2">
          <Tabs
            defaultValue="projects"
            className="w-full"
            onValueChange={setActiveTab}
          >
            <div className="border-b border-zinc-100 px-6 py-4 flex justify-between items-center">
              <TabsList className="bg-transparent gap-6 p-0 h-auto">
                {["Projects", "About", "Awards", "Team"].map((tab) => (
                  <TabsTrigger
                    key={tab}
                    value={tab.toLowerCase()}
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-black rounded-none px-0 py-2 text-zinc-500 data-[state=active]:text-black text-base font-bold"
                  >
                    {tab}
                  </TabsTrigger>
                ))}
              </TabsList>
              <Button className="bg-black text-white hover:bg-zinc-800 rounded-full px-6">
                Contact Studio
              </Button>
            </div>

            <div className="p-6">
              <TabsContent
                value="projects"
                className="mt-0 space-y-8 animate-in fade-in slide-in-from-right-4 duration-300"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-900">
                      Featured Work
                    </h2>
                    <p className="text-zinc-500">
                      Highlights from our recent theatrical and OTT releases.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projects.map((project, i) => (
                    <div key={i} className="group cursor-pointer">
                      <div className="relative aspect-[3/4] md:aspect-video rounded-xl overflow-hidden mb-3 bg-zinc-100">
                        <ImageWithFallback
                          src={project.image}
                          alt={project.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="bg-white/20 backdrop-blur-md p-3 rounded-full text-white border border-white/30">
                            <Play className="h-6 w-6 fill-white" />
                          </div>
                        </div>
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-black/60 backdrop-blur-sm border-none text-white hover:bg-black/70">
                            {project.year}
                          </Badge>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-zinc-900 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                        {project.title}
                        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h3>
                      <p className="text-sm font-medium text-zinc-900 mb-1">
                        {project.role}
                      </p>
                      <p className="text-sm text-zinc-500 line-clamp-2 leading-relaxed">
                        {project.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-50 px-2 py-1 rounded-md border border-zinc-100"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent
                value="about"
                className="mt-0 animate-in fade-in slide-in-from-right-4 duration-300"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-2xl font-bold text-zinc-900">
                      About AM Studios
                    </h2>
                    <p className="text-zinc-600 leading-relaxed text-lg">
                      Founded in 2010, AM Studios has established itself as one
                      of India's premier post-production facilities. Designed by
                      world-renowned acousticians, our facility offers a
                      sanctuary for creativity and technical excellence.
                      <br />
                      <br />
                      We specialize in immersive audio formats including Dolby
                      Atmos HE and theatrical mixing. Our facility has been the
                      birthplace of sound for over 150 feature films and
                      numerous OTT series.
                    </p>

                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                        <Music className="h-6 w-6 text-purple-600 mb-2" />
                        <h4 className="font-bold text-zinc-900">
                          Dolby Certified
                        </h4>
                        <p className="text-sm text-zinc-500">
                          Official Dolby Atmos Premier Studio certification.
                        </p>
                      </div>
                      <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                        <Shield className="h-6 w-6 text-green-600 mb-2" />
                        <h4 className="font-bold text-zinc-900">
                          TPN Verified
                        </h4>
                        <p className="text-sm text-zinc-500">
                          Trusted Partner Network security compliant.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <h3 className="font-bold text-zinc-900">Studio Specs</h3>
                    <div className="space-y-4">
                      {[
                        { label: "Total Area", value: "5000 Sq. Ft." },
                        { label: "Studios", value: "4 Suites" },
                        { label: "Power", value: "Dual Grid + DG" },
                        { label: "Parking", value: "10 Slots" },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="flex justify-between items-center border-b border-zinc-100 pb-2"
                        >
                          <span className="text-zinc-500">{item.label}</span>
                          <span className="font-medium text-zinc-900">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="awards"
                className="mt-0 animate-in fade-in slide-in-from-right-4 duration-300"
              >
                <div className="space-y-4 max-w-2xl">
                  <h2 className="text-2xl font-bold text-zinc-900 mb-6">
                    Awards & Recognition
                  </h2>
                  {awards.map((award, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-4 rounded-xl border border-zinc-100 hover:border-zinc-300 transition-colors bg-white hover:bg-zinc-50"
                    >
                      <div className="h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center shrink-0">
                        <Award className="h-6 w-6 text-amber-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-zinc-900">
                          {award.title}
                        </h4>
                        <p className="text-sm text-zinc-500">
                          {award.org} • {award.year}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-zinc-500">
                        {award.project}
                      </Badge>
                    </div>
                  ))}

                  <div className="mt-8 p-6 bg-zinc-900 rounded-xl text-center">
                    <Award className="h-8 w-8 text-amber-400 mx-auto mb-3" />
                    <p className="text-zinc-400 text-sm">
                      Our work has been nominated for
                    </p>
                    <p className="text-white font-bold text-xl">
                      3 National Awards & 12 Filmfare Awards
                    </p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="team"
                className="mt-0 animate-in fade-in slide-in-from-right-4 duration-300"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {team.map((member, i) => (
                    <div
                      key={i}
                      className="flex gap-4 p-4 rounded-xl border border-zinc-100 hover:border-zinc-300 transition-all bg-white group"
                    >
                      <div className="h-20 w-20 rounded-full overflow-hidden shrink-0">
                        <ImageWithFallback
                          src={member.image}
                          alt={member.name}
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-zinc-900">
                          {member.name}
                        </h3>
                        <p className="text-blue-600 font-medium text-sm">
                          {member.role}
                        </p>
                        <p className="text-zinc-400 text-xs mt-1">
                          {member.exp} Experience
                        </p>
                        <div className="mt-3 flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                          >
                            View Credits
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
