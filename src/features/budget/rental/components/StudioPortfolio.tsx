"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  Calendar,
  ChevronRight,
  ExternalLink,
  Facebook,
  FileText,
  Film,
  Filter,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Play,
  Search,
  Share2,
  Users,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ImageWithFallback } from "./ImageWithFallback";
import { useAgencyPortfolio, useAssetDetails } from "../api/queries";

interface StudioPortfolioProps {
  productId: string;
  onBack?: () => void;
  backLabel?: string;
  showBackButton?: boolean;
}

type PortfolioTab = "about" | "projects" | "team";

const tabs = [
  { id: "about", label: "About", icon: FileText },
  { id: "projects", label: "Projects", icon: Film },
  { id: "team", label: "Team", icon: Users },
] as const;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80";

function normalizeExternalUrl(value?: string | null) {
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function normalizeExperience(value: unknown) {
  if (value === undefined || value === null || value === "") return "N/A";
  if (typeof value === "number") return `${value}+ Years`;

  const text = String(value).trim();
  if (/^\d+$/.test(text)) return `${text}+ Years`;
  return text;
}

export function StudioPortfolio({
  productId,
  onBack,
  backLabel = "Back",
  showBackButton = true,
}: StudioPortfolioProps) {
  const [activeTab, setActiveTab] = useState<PortfolioTab>("about");
  const [projectSearchQuery, setProjectSearchQuery] = useState("");

  // const { data: productDetails, isLoading: isAssetLoading } =
  //   useAssetDetails(productId);

  // const agencyId = String(
  //   productDetails?.details?.agency_details?.id ||
  //     productDetails?.agency_details?.id ||
  //     "",
  // );

  const {
    data: portfolioData,
    isLoading: isPortfolioLoading,
    isError: isPortfolioError,
  } = useAgencyPortfolio(productId);

  React.useEffect(() => {
    if (productId && isPortfolioError) {
      toast.error("Failed to load agency portfolio data.");
    }
  }, [productId, isPortfolioError]);

  const coverImage = portfolioData?.image || "";

  const title = portfolioData?.registered_name || "Not provided";

  const website = portfolioData?.website || "";

  const websiteHref = normalizeExternalUrl(website);

  const estYear = portfolioData?.established_year;

  const gstNumber = portfolioData?.gstin || "Not provided";

  const panNumber = portfolioData?.pan_number || "Not provided";

  const aboutText = portfolioData?.about_company;

  const username = "";

  const socialLinks = [
    { icon: Facebook, label: "Facebook", link: portfolioData?.facebook_page },
    { icon: Instagram, label: "Instagram", link: portfolioData?.instagram },
    { icon: Youtube, label: "YouTube", link: portfolioData?.youtube_channel },
    { icon: Linkedin, label: "LinkedIn", link: portfolioData?.linkedin_page },
    { icon: Film, label: "IMDb", link: portfolioData?.imdb_profile },
    { icon: Play, label: "Showreel", link: portfolioData?.agency_showreel },
  ].filter((item) => item.link && item.link !== "#");

  const cityState =
    portfolioData?.city && portfolioData?.state
      ? `${portfolioData.city}, ${portfolioData.state}`
      : portfolioData?.city || portfolioData?.state || "";

  const address =
    portfolioData?.address && cityState
      ? `${portfolioData?.address}, ${portfolioData.cityState}`
      : portfolioData?.address || cityState || "Address not provided";

  const locationLink =
    address !== "Address not provided"
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
      : "";

  const email = portfolioData?.contact_person_email;

  const phone = portfolioData?.contact_person_phone;

  const statsItems = useMemo(() => {
    const stats = portfolioData?.statistics;
    if (!Array.isArray(stats)) return [];

    return stats
      .filter(Boolean)
      .map((stat: any) => ({
        value: stat.value ?? "",
        label: stat.label?.name || stat.label || "Stat",
      }))
      .filter((stat: any) => stat.value || stat.label);
  }, [portfolioData?.statistics]);

  const fleetItems = useMemo(() => {
    const fleet = portfolioData?.profile_outline?.fleet_inventory;
    if (!Array.isArray(fleet)) return [];

    return fleet.filter(Boolean).map((item: any, index: number) => ({
      num: String(index + 1).padStart(2, "0"),
      title: item.title || "Title not provided",
      description: item.description || "",
      subtitle: item.subtitle || "",
    }));
  }, [portfolioData?.profile_outline?.fleet_inventory]);

  const workWithUs = Array.isArray(portfolioData?.profile_outline?.work_with_us)
    ? portfolioData.profile_outline.work_with_us
    : [];

  const apiFilmography = portfolioData?.filmography || [];

  const projects = useMemo(() => {
    if (!Array.isArray(apiFilmography)) return [];

    return apiFilmography.map((project: any) => ({
      title: project.project_title || "Untitled Project",
      month: project.month || "Unknown",
      year: project.year != null ? String(project.year) : "Unknown",
      services: project.stats || "Services not provided",
      client: project.production || "Production not provided",
      status: project.status || "Status not provided",
      image: project.image || FALLBACK_IMAGE,
      watchUrl: project.project_link || "#",
      award: project.awards || "",
    }));
  }, [apiFilmography]);

  const apiTeam = portfolioData?.team_management || [];

  const teamMembers = useMemo(() => {
    if (!Array.isArray(apiTeam)) return [];

    return apiTeam.map((member: any) => ({
      name: member.name || "Unnamed Member",
      role: member.designation || "Designation not provided",
      exp: normalizeExperience(member.experience),
      image: member.image || FALLBACK_IMAGE,
    }));
  }, [apiTeam]);

  const handleShare = async () => {
    if (typeof window === "undefined") return;

    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Unable to copy the link.");
    }
  };

  const handleMessage = () => {
    toast.info(`Connecting you with ${title}...`);
  };

  const [selectedProjectYear, setSelectedProjectYear] = useState("all");

  const availableProjectYears = useMemo(() => {
    if (!Array.isArray(projects)) return [];

    return Array.from(
      new Set(
        projects
          .map((project: any) => project.year)
          .filter(
            (year) => year && year !== "Unknown" && year !== "Date not added",
          ),
      ),
    ).sort((a, b) => Number(b) - Number(a));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = projectSearchQuery.trim().toLowerCase();

    return projects.filter((project: any) => {
      const matchesSearch =
        !query ||
        [project.title, project.services, project.client].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );

      const matchesYear =
        selectedProjectYear === "all" ||
        String(project.year) === selectedProjectYear;

      return matchesSearch && matchesYear;
    });
  }, [projectSearchQuery, projects, selectedProjectYear]);

  if (isPortfolioLoading && productId) {
    return (
      <div className="min-h-screen w-full bg-white px-4 py-5 md:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px] animate-pulse space-y-8">
          <div className="h-11 border-b border-zinc-100" />
          <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
            <div className="space-y-3">
              <div className="aspect-[1.35] rounded-2xl bg-zinc-200" />
              <div className="h-10 rounded-full bg-zinc-100" />
            </div>
            <div className="space-y-5">
              <div className="h-12 w-2/3 rounded bg-zinc-200" />
              <div className="h-4 w-44 rounded bg-zinc-100" />
              <div className="h-px bg-zinc-100" />
              <div className="h-20 rounded bg-zinc-100" />
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="h-20 rounded bg-zinc-100" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white font-sans text-zinc-950">
      <div className="border-b border-[#F4F4F5]">
        <div className="mx-auto flex py-[14px] px-[36px] max-w-[1440px] items-center justify-between ">
          {showBackButton && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="group flex items-center gap-2.5 h-9 text-[14px] leading-[20px] cursor-pointer font-[500] text-[#52525C] transition-colors hover:text-zinc-950 flex  px-[17px] p-2 items-center justify-center rounded-[10px] border border-[#E4E4E7] shadow-[0px_1px_2px_-1px_#0000001A,0px_1px_3px_0px_#0000001A] bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              {backLabel}
            </button>
          ) : (
            <span />
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleShare}
            className="h-9 rounded-full border-[#E4E4E7] px-3.5 text-[14px] leading-[20px] text-[#52525C] font-medium shadow-none"
          >
            <ExternalLink className=" h-3.5 w-3.5" />
            Share
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-7 md:px-8 lg:px-12">
        <section className="grid gap-[24px] lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-[24px]">
          <div className="min-w-0">
            <div className="w-[258px] h-[193px] overflow-hidden rounded-[16px] border border-[#0000000D] bg-zinc-100">
              <ImageWithFallback
                src={coverImage}
                alt={title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="text-center text-[10px] py-2 font-extrabold uppercase tracking-[0.24em] leading-[15px] text-[#9F9FA9]">
              Response &lt; 2 hours
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleMessage}
              className="mt-2 h-10 w-full rounded-[14px] border-[#E4E4E7] bg-white text-[12px] font-bold uppercase tracking-[0.1em] text-zinc-900 shadow-sm"
            >
              <MessageSquare className="mr-2 h-3.5 w-3.5" />
              Message Agency
            </Button>
          </div>

          <div className="min-w-0">
            <h1 className="text-[32px] text-[#18181B] leading-[51.3px] tracking-[-0.04em] font-extrabold sm:text-[40px] lg:text-[54px]">
              {title}
            </h1>

            {(estYear || website) && (
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[14px] leading-[20px] font-[500] text-[#52525C]">
                {estYear && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Est. {estYear}
                  </span>
                )}
                {estYear && website && (
                  <span className="h-3 w-px bg-zinc-300" aria-hidden="true" />
                )}
                {website && (
                  <a
                    href={websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-zinc-700 font-[600] underline hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5 text-zinc-400" />
                    {website
                      .replace(/^https?:\/\/(www\.)?/i, "")
                      .replace(/\/$/, "")}
                  </a>
                )}
              </div>
            )}

            <div className="my-4 h-px bg-zinc-200" />

            <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-start">
              <div>
                <p className="text-[10px] font-extrabold uppercase leading-[15px] tracking-[2.12px] text-[#9F9FA9]">
                  Registered entity • Digital invoice ready
                </p>

                <div className="mt-3 flex items-start">
                  <div className="min-w-[150px] border-r border-zinc-200 pr-6">
                    <p className="text-[10px] font-bold uppercase leading-[15px] tracking-[1.12px] text-[#9F9FA9]">
                      GST Number
                    </p>
                    <p className="mt-1.5 text-[14px] font-bold tracking-[0.7px] text-[#18181B]">
                      {gstNumber}
                    </p>
                  </div>

                  <div className="pl-6">
                    <p className="text-[10px] font-bold uppercase leading-[15px] tracking-[1.12px] text-[#9F9FA9]">
                      PAN Number
                    </p>
                    <p className="mt-1.5 text-[14px] font-bold tracking-[0.7px] text-[#52525C]">
                      {panNumber}
                    </p>
                  </div>
                </div>
              </div>

              {(socialLinks.length > 0 || username) && (
                <div className="xl:text-right">
                  <p className="text-[10px] font-extrabold uppercase leading-[15px] tracking-[2.12px] text-[#9F9FA9]">
                    Connect & Follow
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 xl:justify-end">
                    {socialLinks.map(({ icon: Icon, label, link }) => (
                      <button
                        key={label}
                        type="button"
                        aria-label={`Visit ${label}`}
                        onClick={() =>
                          window.open(
                            normalizeExternalUrl(link),
                            "_blank",
                            "noopener,noreferrer",
                          )
                        }
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-950"
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    ))}

                    {username && (
                      <span className="rounded-full border border-[#E4E4E7] px-3.5 py-2 text-[10px] font-semibold text-zinc-700">
                        {username}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {statsItems.length > 0 && (
              <div className="mt-4 flex gap-8 border-t border-zinc-200 pt-4 ">
                {statsItems.map((stat: any, index: number) => (
                  <div
                    key={`${stat.label}-${index}`}
                    className={cn(
                      "min-w-0  pr-8 first:pl-0",
                      index < statsItems.length - 1 &&
                        "border-r border-zinc-200",
                    )}
                  >
                    <div className="text-[24px] font-[800] leading-none tracking-[-0.03em] text-[#18181B] ">
                      {stat.value}
                    </div>
                    <div className="mt-2 text-[10px] font-bold uppercase leading-[15px] tracking-[2.12px] text-[#9F9FA9]">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as PortfolioTab)}
          className="mt-5 w-full"
        >
          <div className="border-b border-zinc-200">
            <TabsList className="h-auto w-full justify-start gap-7 rounded-none bg-transparent p-0">
              {tabs.map(({ id, label, icon: Icon }) => (
                <TabsTrigger
                  key={id}
                  value={id}
                  className="relative rounded-none border-b-2 border-transparent bg-transparent px-0 py-3 text-xs font-semibold text-zinc-500 shadow-none data-[state=active]:border-blue-600 data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:shadow-none"
                >
                  <Icon className="mr-1.5 h-3.5 w-3.5" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent
            value="about"
            className="mt-[10px] focus-visible:outline-none"
          >
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
              <div className="space-y-[24px]">
                <section className="rounded-[12px] border border-[#E4E4E7] bg-white p-[24px] shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="h-5 w-1 rounded-full bg-[#155DFC]" />
                    <h2 className="text-[20px] leading-[28px] tracking-[-0.45px]  font-bold text-zinc-950">
                      About {title}
                    </h2>
                  </div>

                  <div className="mt-[24px] max-w-[90%] space-y-[24px] pl-3 text-[16px] leading-[26px] tracking-[-0.31px] text-[#52525C]">
                    {aboutText ? (
                      <p className="whitespace-pre-line">{aboutText}</p>
                    ) : (
                      <>
                        <p>
                          Established in {estYear || "the industry"},{" "}
                          <span className="font-semibold text-zinc-900">
                            {title}
                          </span>{" "}
                          provides comprehensive production support for film,
                          television, and commercial projects.
                        </p>
                        <p>
                          Services include production equipment, studio
                          facilities, logistics, props, costumes, and other
                          essential production infrastructure.
                        </p>
                      </>
                    )}
                  </div>
                </section>

                {fleetItems.length > 0 && (
                  <section className="rounded-[16px] border border-[#E4E4E7] bg-white p-[24px] shadow-sm">
                    <div className="flex items-center gap-2">
                      <span className="h-5 w-1 rounded-full bg-[#155DFC]" />
                      <h2 className="text-[20px] leading-[28px] tracking-[-0.45px]  font-bold text-zinc-950">
                        Our Fleet & Inventory
                      </h2>
                    </div>
                    <p className="mt-1 pl-3 text-[14px] leading-[20px] tracking-[-0.15px]   text-[#71717B]">
                      Comprehensive production support infrastructure.
                    </p>

                    <div className="mt-[24px] grid gap-3 sm:grid-cols-2">
                      {fleetItems.map((item: any, index: number) => (
                        <article
                          key={`${item.category}-${index}`}
                          className="relative min-h-[98px] overflow-hidden rounded-[16px] bg-[#FAFAFA80] p-[24px] border border-[#F4F4F5] "
                        >
                          <div className="absolute -right-1 -top-5 text-[100px] font-black leading-none tracking-[-0.08em] text-[#F4F4F5]">
                            {item.num}
                          </div>
                          <div className="relative z-10">
                            <div className="mb-4 h-1 w-5 rounded-full bg-[#155DFC]" />
                            <div className="text-[12px] font-bold uppercase leading-[16px] tracking-[1.2px] text-[#9F9FA9]">
                              {item.title}
                            </div>
                            <div className="mt-1 text-[20px] font-bold leading-[28px] tracking-[-0.95px] text-[#18181B]">
                              {item.description}
                            </div>
                            {item.subtitle && (
                              <div className="mt-1 text-[14px] font-[500] leading-[22px] tracking-[-0.15px] text-[#71717B]">
                                {item.subtitle}
                              </div>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {workWithUs.length > 0 && (
                  <section className="pt-2">
                    <div>
                      <h2 className=" text-[20px] leading-[28px] font-bold text-[#0F172B]">
                        Why Partner With Us?
                      </h2>
                      <p className=" text-[14px] leading-[20px] text-[#62748E]">
                        Four key pillars defining our service excellence.
                      </p>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {workWithUs.map((item: any, index: number) => (
<article
  key={`${item.title}-${index}`}
  className="group relative min-h-[108px] overflow-hidden rounded-[16px] border border-[#F1F5F9] bg-white p-[24px] pl-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[5px_7px_16px_rgba(15,23,42,0.10)]"
>
                          <span
                            className={cn(
                              "absolute inset-y-0 left-0 w-1",
                              index % 4 === 0 && "bg-blue-500",
                              index % 4 === 1 && "bg-violet-500",
                              index % 4 === 2 && "bg-purple-500",
                              index % 4 === 3 && "bg-orange-400",
                            )}
                          />
                          <div className="absolute right-0 -top-9 text-[150px] font-black leading-none tracking-[-0.08em] text-[#F8FAFC]">
                            {String(index + 1).padStart(2, "0")}
                          </div>
                          <div className="relative z-10 pr-8">
                            {item.subtitle && (
                              <div className="text-[12px] font-bold uppercase tracking-[1.2px] text-[#90A1B9]">
                                {item.subtitle}
                              </div>
                            )}
                            <h3 className="mt-1 text-[24px] leading-[32px] font-bold text-[#0F172B]">
                              {item.title}
                            </h3>
                            <p className="mt-2 text-[14px] font-[500] leading-[22px] text-[#62748E]">
                              {item.description}
                            </p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              <aside className="rounded-[16px] border border-[#E4E4E7] bg-white p-[25px] shadow-sm">
                <h2 className="text-[18px]  font-bold text-[#18181B]">
                  Rental Desk
                </h2>

                <div className="mt-5 space-y-5">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                    <div>
                      <h3 className="text-[14px] font-bold leading-[20px] text-zinc-900">
                        Main Warehouse
                      </h3>
                      <p className="mt-1 text-[14px] leading-4 text-[#71717B]">
                        {address}
                      </p>
                      {locationLink && (
                        <a
                          href={locationLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[14px] font-bold text-blue-600 hover:underline"
                        >
                          View on Map
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                    <div>
                      <h3 className="text-[14px] font-bold leading-[20px] text-zinc-900">
                        Quotations
                      </h3>
                      {email ? (
                        <a
                          href={`mailto:${email}`}
                          className="mt-[2px] block break-all text-[14px] font-semibold text-blue-600 hover:underline"
                        >
                          {email}
                        </a>
                      ) : (
                        <p className="mt-[2px] text-[14px] text-zinc-400">
                          Not provided
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                    <div>
                      <h3 className="text-[14px] font-bold leading-[20px] text-zinc-900">
                        Or Call
                      </h3>
                      {phone ? (
                        <a
                          href={`tel:${phone}`}
                          className="mt-[2px] block text-[14px] font-semibold text-[#52525C]"
                        >
                          {phone}
                        </a>
                      ) : (
                        <p className="mt-[2px] text-[14px] text-[#52525C]">
                          Contact unavailable
                        </p>
                      )}
                      <p className="mt-[2px] text-[12px] uppercase tracking-[0.1em] text-[#9F9FA9]">
                        Mon-Sat, 9am - 7pm
                      </p>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </TabsContent>

          <TabsContent
            value="projects"
            className="mt-[10px] focus-visible:outline-none"
          >
            <section className="overflow-hidden rounded-[12px] border border-[#E4E4E7] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06)]">
              {/* Header */}
              <div className="border-b border-[#E4E4E7] p-5 md:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
                  <div className="space-y-1">
                    <h2 className="text-[18px] font-bold leading-[28px] text-[#18181B]">
                      Active Productions
                    </h2>
                    <p className="text-[14px] leading-[20px] text-[#71717B]">
                      Manage and track the films currently serviced by the
                      agency.
                    </p>
                  </div>

                  <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto md:shrink-0">
                    <div className="relative w-full sm:flex-1 md:w-[230px]">
                      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
                      <input
                        type="text"
                        placeholder="Search projects..."
                        value={projectSearchQuery}
                        onChange={(event) =>
                          setProjectSearchQuery(event.target.value)
                        }
                        className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]/80 pl-11 pr-4 text-[14px] text-[#18181B] shadow-sm outline-none transition placeholder:text-[#A1A1AA] focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF]"
                      />
                    </div>

                    <Select
                      value={selectedProjectYear}
                      onValueChange={setSelectedProjectYear}
                    >
                      <SelectTrigger className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-[13px] font-medium text-[#52525C] shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition hover:bg-[#FAFAFA] focus:ring-1 focus:ring-[#007FFF] sm:w-[145px]">
                        <div className="flex min-w-0 items-center gap-2">
                          <Filter className="h-3.5 w-3.5 shrink-0 text-[#52525C]" />
                          <SelectValue placeholder="All Years" />
                        </div>
                      </SelectTrigger>

                      <SelectContent
                        position="popper"
                        sideOffset={8}
                        className="min-w-[145px] overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.14),0_3px_10px_rgba(0,0,0,0.08)]"
                      >
                        <SelectItem
                          value="all"
                          className="cursor-pointer rounded-lg px-3 py-2 text-[13px] font-medium text-[#52525C] focus:bg-[#F4F7FF] focus:text-[#155DFC]"
                        >
                          All Years
                        </SelectItem>

                        {availableProjectYears.map((year) => (
                          <SelectItem
                            key={year}
                            value={String(year)}
                            className="cursor-pointer rounded-lg px-3 py-2 text-[13px] font-medium text-[#52525C] focus:bg-[#F4F7FF] focus:text-[#155DFC]"
                          >
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Project list */}
              <div className="space-y-4 p-4 md:p-6">
                {filteredProjects.length > 0 ? (
                  filteredProjects.map((project: any, index: number) => (
                    <article
                      key={`${project.title}-${index}`}
                      className="group rounded-[12px] border border-[#E4E4E7] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.06)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.08)]"
                    >
                      <div className="p-4 md:px-5 md:py-3.5">
                        {/* Mobile layout */}
                        <div className="space-y-4 md:hidden">
                          <div className="flex items-start justify-between gap-4">
                            {/* Date */}
                            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center">
                              {project.month !== "Unknown" && (
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9F9FA9]">
                                  {project.month}
                                </span>
                              )}

                              {project.year !== "Unknown" && (
                                <span className="mt-1 text-xl font-bold leading-none text-[#18181B]">
                                  {project.year}
                                </span>
                              )}

                              {project.month === "Unknown" &&
                                project.year === "Unknown" && (
                                  <span className="text-center text-[10px] leading-4 text-[#9F9FA9]">
                                    Date not added
                                  </span>
                                )}
                            </div>

                            {/* Image */}
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]">
                              <ImageWithFallback
                                src={project.image}
                                alt={project.title}
                                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                              />
                            </div>
                          </div>

                          {/* Details */}
                          <div className="space-y-2">
                            <h3 className="text-[16px] font-bold text-[#18181B] transition-colors group-hover:text-[#007FFF]">
                              {project.title}
                            </h3>

                            {project.client !== "Production not provided" && (
                              <p className="text-[14px] font-semibold text-[#3F3F46]">
                                {project.client}
                              </p>
                            )}

                            {project.status !== "Status not provided" && (
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[#71717B]">
                                {String(project.status).replaceAll("_", " ")}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-2">
                              {project.services !== "Services not provided" && (
                                <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-1 text-[12px] text-[#52525C]">
                                  {project.services}
                                </span>
                              )}

                              {project.award && (
                                <span className="inline-flex items-center gap-1.5 rounded border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-1 text-[12px] font-medium text-[#18181B]">
                                  <Award className="h-3 w-3" />
                                  {project.award}
                                </span>
                              )}
                            </div>
                          </div>

                          {project.watchUrl !== "#" && (
                            <div className="border-t border-[#F4F4F5] pt-3">
                              <a
                                href={project.watchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#007FFF] text-[12px] font-medium text-[#007FFF] transition-colors hover:bg-[#007FFF] hover:text-white"
                              >
                                Watch
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          )}
                        </div>

                        {/* Desktop layout */}
                        <div className="hidden items-center gap-6 py-1 md:flex">
                          {/* Date */}
                          <div className="flex h-[72px] w-[72px] shrink-0 flex-col items-start justify-center">
                            {project.month !== "Unknown" && (
                              <span className="pl-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9F9FA9]">
                                {project.month}
                              </span>
                            )}

                            {project.year !== "Unknown" && (
                              <span className="text-2xl font-bold leading-none text-[#18181B]">
                                {project.year}
                              </span>
                            )}

                            {project.month === "Unknown" &&
                              project.year === "Unknown" && (
                                <span className="text-[10px] leading-4 text-[#9F9FA9]">
                                  Date not added
                                </span>
                              )}
                          </div>

                          <div className="h-14 w-px shrink-0 bg-[#E4E4E7]" />

                          {/* Project details */}
                          <div className="min-w-0 flex-1 space-y-1">
                            <h3 className="truncate text-[18px] font-bold text-[#18181B] transition-colors group-hover:text-[#007FFF]">
                              {project.title}
                            </h3>

                            <div className="flex flex-wrap items-center gap-3">
                              {project.services !== "Services not provided" && (
                                <span className="text-[14px] font-medium text-[#52525C]">
                                  {project.services}
                                </span>
                              )}

                              {project.award && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-0.5 text-[12px] font-normal text-[#18181B]">
                                  <Award className="h-3 w-3" />
                                  {project.award}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Production details */}
                          <div className="flex shrink-0 items-center gap-4">
                            <div className="space-y-1 text-right">
                              {project.client !== "Production not provided" && (
                                <p className="max-w-[180px] truncate text-[14px] font-bold text-[#18181B]">
                                  {project.client}
                                </p>
                              )}

                              {project.status !== "Status not provided" && (
                                <p className="text-[10px] font-medium uppercase tracking-wider text-[#71717B]">
                                  {String(project.status).replaceAll("_", " ")}
                                </p>
                              )}

                              {project.watchUrl !== "#" && (
                                <a
                                  href={project.watchUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#007FFF] transition-colors hover:text-[#0066CC]"
                                >
                                  Watch
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>

                            {/* Image */}
                            <div className="h-[62px] w-[92px] shrink-0 overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] shadow-sm">
                              <ImageWithFallback
                                src={project.image}
                                alt={project.title}
                                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="flex flex-col items-center gap-2 rounded-[12px] border border-[#E4E4E7] bg-white px-4 py-16 text-center shadow-sm">
                    <Film className="h-8 w-8 text-[#D4D4D8]" />

                    <p className="text-[14px] font-medium text-[#52525C]">
                      {projectSearchQuery || selectedProjectYear !== "all"
                        ? "No projects found matching your filters."
                        : "No active productions available."}
                    </p>

                    {(projectSearchQuery || selectedProjectYear !== "all") && (
                      <p className="text-[12px] text-[#A1A1AA]">
                        Try adjusting the search text or selected year.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
          </TabsContent>

          <TabsContent
            value="team"
            className="mt-[10px] focus-visible:outline-none"
          >
            <section>
              <div className="flex items-center gap-2">
                <span className="h-5 w-1 rounded-full bg-blue-600" />
                <h2 className="text-[20px] leading-[28px] font-bold text-[#18181B]">
                  Meet the Team
                </h2>
              </div>
              <p className=" pl-3 text-[14px] text-[#71717B] leading-[20px]">
                The experts managing your production needs.
              </p>

              <div className="mt-[24px] border-t border-zinc-200 pt-[24px]">
                {teamMembers.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {teamMembers.map((member: any, index: number) => (
                      <article
                        key={`${member.name}-${index}`}
                        className="overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white shadow-sm"
                      >
                        <div className="mx-auto h-[256px] w-[256px] overflow-hidden bg-zinc-100">
                          <ImageWithFallback
                            src={member.image}
                            alt={member.name}
                            className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.02]"
                          />
                        </div>

                        <div className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <h3 className="min-w-0 truncate leading-[23px] tracking-[-0.31px] text-[16px] font-bold text-zinc-950">
                              {member.name}
                            </h3>
                            <span className="shrink-0 rounded-full border border-[#71717B] bg-white px-2 py-1 text-[12px] leading-[18px] font-medium text-zinc-500">
                              {member.exp}
                            </span>
                          </div>

                          <p className="mt-[1px] text-[14px] leading-[18px] text-[#71717B] leading-[20px]">
                            {member.role}
                          </p>

                          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-4 text-[14px] font-semibold text-zinc-600">
                            <button
                              type="button"
                              onClick={() =>
                                toast.info(
                                  `Viewing profile for ${member.name}...`,
                                )
                              }
                              className="flex w-full items-center justify-between hover:text-zinc-950"
                            >
                              <span>View Profile</span>
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-50">
                                <ChevronRight className="h-3 w-3" />
                              </span>
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center text-sm text-zinc-400">
                    No team members listed.
                  </div>
                )}
              </div>
            </section>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
