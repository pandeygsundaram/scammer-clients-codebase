"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Globe,
  MessageSquare,
  Share2,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  MapPin,
  Mail,
  Phone,
  FileText,
  Film,
  Award,
  Users,
  Search,
  Filter,
  ExternalLink,
  ChevronRight,
  Linkedin,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageWithFallback } from "./ImageWithFallback";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAssetDetails, useAgencyPortfolio } from "../api/queries";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  audioProjects,
  audioTeam,
  diProjects,
  diTeam,
} from "../config";

interface StudioPortfolioProps {
  product: any;
  onBack: () => void;
}

const tabs = [
  // { id: "inventory", label: "Inventory", icon: Package },
  { id: "about", label: "About", icon: FileText },
  { id: "projects", label: "Projects", icon: Film },
  // { id: "awards", label: "Awards", icon: Award },
  { id: "team", label: "Team", icon: Users },
  // { id: "reviews", label: "Reviews", icon: Star },
] as const;

export function StudioPortfolio({ product, onBack }: StudioPortfolioProps) {
  const [activeTab, setActiveTab] = useState<
    "inventory" | "about" | "projects" | "awards" | "team" | "reviews"
  >("about");
  const [projectSearchQuery, setProjectSearchQuery] = useState("");

  const { data: productDetails, isLoading } = useAssetDetails(product?.id);
  const agencyDetails = productDetails?.details?.agency_details || productDetails?.agency_details;

  // Resolve agencyId dynamically
  const agencyId = String(
    agencyDetails?.id ||
    agencyDetails?.agency ||
    productDetails?.details?.agency ||
    productDetails?.agency ||
    product?.agency_details?.id ||
    product?.agency_details?.agency ||
    product?.agencyId ||
    product?.agency ||
    ""
  );

  const { data: portfolioData, isLoading: isPortfolioLoading } = useAgencyPortfolio(agencyId);

  React.useEffect(() => {
    if (agencyId && !isPortfolioLoading && !portfolioData) {
      toast.error("Failed to load agency portfolio data.");
    }
  }, [agencyId, isPortfolioLoading, portfolioData]);

  if (isPortfolioLoading && agencyId) {
    return (
      <div className="w-full min-h-screen bg-white p-4 md:p-6 lg:p-8 font-sans flex flex-col gap-6 animate-pulse">
        {/* Header Top Bar Skeleton */}
        <div className="w-full flex justify-between items-center bg-white/90 backdrop-blur-md rounded-2xl p-3 px-5 border border-zinc-200 shadow-sm h-16">
          <div className="h-8 bg-zinc-200 rounded w-40" />
          <div className="h-8 bg-zinc-200 rounded-full w-24" />
        </div>

        {/* Main Profile Card Skeleton */}
        <div className="w-full bg-white rounded-[40px] border border-zinc-200/70 shadow-sm p-6 md:p-8 lg:p-[40px] flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* Left Column Skeleton */}
          <div className="w-full lg:w-[328px] lg:shrink-0 flex flex-col gap-5">
            <div className="w-full aspect-[328/230] rounded-[24px] bg-zinc-200" />
            <div className="h-12 bg-zinc-200 rounded-2xl w-full" />
          </div>
          {/* Right Column Skeleton */}
          <div className="flex-1 flex flex-col justify-between min-w-0">
            <div className="space-y-4">
              <div className="h-10 bg-zinc-200 rounded w-2/3" />
              <div className="h-4 bg-zinc-200 rounded w-1/3" />
              <div className="w-full h-px bg-zinc-200 my-6" />
              <div className="h-20 bg-zinc-100 rounded-2xl w-full" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 pt-8 border-t border-zinc-200">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-8 bg-zinc-200 rounded w-16" />
                  <div className="h-3 bg-zinc-200 rounded w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs Skeleton */}
        <div className="w-full bg-white border-b border-zinc-200 px-6 py-4 flex gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-5 bg-zinc-200 rounded w-20" />
          ))}
        </div>
      </div>
    );
  }



  const isDI = product?.subType === "DI/Color";
  const projects = isDI ? diProjects : audioProjects;
  const team = isDI ? diTeam : audioTeam;

  // Real or fallback details matching Figma design
  const coverImage =
    portfolioData?.hero_banner ||
    portfolioData?.cover_image ||
    portfolioData?.banner ||
    portfolioData?.logo ||
    portfolioData?.image ||
    productDetails?.details?.assets_details?.rental_item?.image ||
    product?.image ||
    product?.images?.[0] ||
    "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=600&q=80";

  const title =
    portfolioData?.brand_name ||
    portfolioData?.registered_name ||
    portfolioData?.name ||
    portfolioData?.title ||
    portfolioData?.agency_name ||
    productDetails?.name ||
    productDetails?.details?.name ||
    product?.title ||
    "Not provided";

  const rawWebsite =
    portfolioData?.website ||
    agencyDetails?.website ||
    product?.website;

  const website = rawWebsite && !rawWebsite.endsWith("/") && !rawWebsite.includes("?") && !rawWebsite.includes("#")
    ? `${rawWebsite}/`
    : rawWebsite;

  const estYear =
    portfolioData?.established_year ||
    portfolioData?.est_year ||
    agencyDetails?.established_year ||
    product?.establishedYear;

  const gstNumber =
    portfolioData?.gst_number ||
    portfolioData?.gst ||
    agencyDetails?.gst_number ||
    product?.gstNumber ||
    "Not provided";

  const tanNumber =
    portfolioData?.tan_number ||
    portfolioData?.tan ||
    agencyDetails?.tan_number ||
    product?.tanNumber ||
    "Not provided";

  const aboutText =
    portfolioData?.about_company ||
    portfolioData?.about_text ||
    portfolioData?.about ||
    portfolioData?.description ||
    agencyDetails?.about_text ||
    agencyDetails?.about ||
    productDetails?.details?.description ||
    product?.aboutText;

  const rawUsername =
    portfolioData?.username ||
    portfolioData?.screen_name ||
    agencyDetails?.username ||
    agencyDetails?.screen_name ||
    (title && title !== "Not provided" ? title.toLowerCase().replace(/\s+/g, "") : undefined);

  const username = rawUsername
    ? (rawUsername.startsWith("@") ? rawUsername : `@${rawUsername}`)
    : undefined;

  const socialLinks = {
    facebook: portfolioData?.facebook_page || portfolioData?.facebook || portfolioData?.social_links?.facebook || agencyDetails?.facebook,
    instagram: portfolioData?.instagram || portfolioData?.social_links?.instagram || agencyDetails?.instagram,
    youtube: portfolioData?.youtube_channel || portfolioData?.youtube || portfolioData?.social_links?.youtube || agencyDetails?.youtube,
    twitter: portfolioData?.twitter || portfolioData?.social_links?.twitter || agencyDetails?.twitter,
    linkedin: portfolioData?.linkedin_page || portfolioData?.linkedin || portfolioData?.social_links?.linkedin || agencyDetails?.linkedin,
    imdb: portfolioData?.imdb_profile || portfolioData?.imdb || portfolioData?.social_links?.imdb,
    showreel: portfolioData?.agency_showreel || portfolioData?.showreel || portfolioData?.social_links?.showreel,
  };

  // The backend API response has a typo key "flimography" inside the details object.
  // We check both the typo and the correct spelling at the details and agency_details levels.
  const apiFilmography =
    portfolioData?.flimography ||
    portfolioData?.filmography ||
    portfolioData?.projects ||
    productDetails?.details?.flimography ||
    productDetails?.details?.filmography ||
    agencyDetails?.flimography ||
    agencyDetails?.filmography ||
    [];

  const apiTeam =
    portfolioData?.team ||
    portfolioData?.team_management ||
    portfolioData?.team_members ||
    portfolioData?.members ||
    productDetails?.details?.team ||
    agencyDetails?.team ||
    productDetails?.details?.team_members ||
    agencyDetails?.team_members ||
    [];

  const rawAddress =
    portfolioData?.address ||
    agencyDetails?.address;

  const cityState = portfolioData?.city && portfolioData?.state
    ? `${portfolioData.city}, ${portfolioData.state}`
    : (portfolioData?.city || portfolioData?.state || agencyDetails?.city || "");

  const address = rawAddress || cityState || "Address not provided";

  const email =
    portfolioData?.contact_person_email ||
    portfolioData?.email ||
    agencyDetails?.email;

  const phone =
    portfolioData?.contact_person_phone ||
    portfolioData?.phone ||
    agencyDetails?.phone;

  const websiteHref = website
    ? (website.startsWith("http://") || website.startsWith("https://")
      ? website
      : `https://${website}`)
    : "";

  const statsList = portfolioData?.statistics;
  const statsItems = Array.isArray(statsList) && statsList.length > 0
    ? statsList.map((stat: any) => {
        if (!stat) return { value: "", label: "Stat" };
        return {
          value: stat.value || "",
          label: stat.label?.name || stat.label || "Stat",
        };
      })
    : [];

  const fleetInventory = portfolioData?.profile_outline?.fleet_inventory;
  const fleetItems = Array.isArray(fleetInventory) && fleetInventory.length > 0
    ? fleetInventory.map((item: any, idx: number) => {
        if (!item) return { num: String(idx + 1).padStart(2, "0"), category: "Category", value: "", desc: "" };
        const descText = typeof item.description === "string" ? item.description : String(item.description || "");
        let value = descText;
        let desc = "";
        
        const separators = [" | ", " : ", " - "];
        for (const sep of separators) {
          if (descText.includes(sep)) {
            const parts = descText.split(sep);
            value = parts[0].trim();
            desc = parts.slice(1).join(sep).trim();
            break;
          }
        }
        
        return {
          num: String(idx + 1).padStart(2, "0"),
          category: item.title || "Category",
          value,
          desc,
        };
      })
    : [];

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleMessage = () => {
    toast.info(`Connecting you with ${title}...`);
  };

  return (
    <div className="w-full min-h-screen bg-white p-4 md:p-6 lg:p-8 font-sans flex flex-col gap-6 animate-in fade-in duration-300">
      {/* Header Top Bar */}
      <div className="w-full flex justify-between items-center bg-white rounded-2xl p-3 px-5 border border-zinc-200/60 shadow-sm sticky top-14 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="group flex items-center justify-center w-10 h-10 rounded-full border border-zinc-200 hover:bg-zinc-50 transition-colors"
            aria-label="Back to Booking"
          >
            <ArrowLeft className="h-5 w-5 text-zinc-600 group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <span 
            onClick={onBack}
            className="text-zinc-700 hover:text-zinc-900 cursor-pointer font-bold text-sm select-none"
          >
            Back to Booking
          </span>
        </div>

        <Button
          onClick={handleShare}
          variant="outline"
          className="rounded-full border border-zinc-200 px-5 py-2 flex items-center gap-2 hover:bg-zinc-50 text-zinc-700 hover:text-zinc-900 font-semibold text-sm shadow-sm h-10 transition-all"
        >
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>

      {/* Main Profile Card */}
      <div className="w-full bg-white rounded-[40px] border border-zinc-200/70 shadow-sm p-6 md:p-8 lg:p-[40px] flex flex-col lg:flex-row gap-8 lg:gap-10">
        
        {/* Left Column: Image and Message Action */}
        <div className="w-full lg:w-[328px] xl:shrink-0 flex flex-col gap-5">
          <div className="w-full aspect-[328/230] rounded-[24px] overflow-hidden bg-zinc-50 border border-zinc-200/60 relative shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
            <ImageWithFallback
              src={coverImage}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-bold text-zinc-400 tracking-[0.18em] uppercase text-center mt-3">
              RESPONSE &lt; 2 HOURS
            </span>
            <Button
              onClick={handleMessage}
              className="w-full h-12 bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-900 hover:bg-zinc-50 rounded-2xl font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm uppercase"
            >
              <MessageSquare className="h-4 w-4 text-zinc-600" />
              Message Agency
            </Button>
          </div>
        </div>

        {/* Right Column: Title, Metadata & Info */}
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            {/* Agency Name */}
            <h1 className="text-3xl md:text-[36px] lg:text-[40px] font-bold text-zinc-950 tracking-tight leading-none mb-3">
              {title}
            </h1>

            {/* Est & Website info */}
            {(estYear || website) && (
              <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500 font-medium mb-5">
                {estYear && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-zinc-400" />
                    Est. {estYear}
                  </span>
                )}
                {estYear && website && <span className="text-zinc-300 mx-1 select-none">|</span>}
                {website && (
                  <a
                    href={websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-zinc-900 transition-colors"
                  >
                    <Globe className="h-4 w-4 text-zinc-400" />
                    {website.replace(/https?:\/\/(www\.)?/, "")}
                  </a>
                )}
              </div>
            )}

            <div className="w-full h-px bg-zinc-200/80 my-6" />

            {/* Registry Details & Socials (Side by Side) */}
            <div className="flex flex-col 2xl:flex-row justify-between items-start gap-8 mt-5">
              {/* Left block: Registry Details */}
              <div className="flex flex-col gap-3 flex-1">
                <span className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                  REGISTERED ENTITY • DIGITAL INVOICE READY
                </span>
                <div className="flex items-center gap-12 mt-1">
                  <div className="flex flex-col pr-12 border-r border-zinc-200/80">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                      GST NUMBER
                    </span>
                    <span className="text-[14px] font-bold text-zinc-950 mt-1 select-all">
                      {gstNumber}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                      TAN NUMBER
                    </span>
                    <span className="text-[14px] font-bold text-zinc-950 mt-1 select-all">
                      {tanNumber}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right block: Connect & Follow */}
              {(socialLinks.facebook || socialLinks.instagram || socialLinks.youtube || socialLinks.twitter || socialLinks.linkedin || socialLinks.imdb || socialLinks.showreel || username) && (
                <div className="flex flex-col gap-3">
                  <span className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase 2xl:text-right">
                    CONNECT & FOLLOW
                  </span>
                  <div className="flex flex-wrap items-center gap-2 2xl:justify-end mt-1">
                    {[
                      { icon: Facebook, label: "Facebook", link: socialLinks.facebook },
                      { icon: Instagram, label: "Instagram", link: socialLinks.instagram },
                      { icon: Youtube, label: "Youtube", link: socialLinks.youtube },
                      { icon: Twitter, label: "Twitter", link: socialLinks.twitter },
                      { icon: Linkedin, label: "LinkedIn", link: socialLinks.linkedin },
                      { icon: Film, label: "IMDb", link: socialLinks.imdb },
                      { icon: Play, label: "Showreel", link: socialLinks.showreel },
                    ].filter(social => social.link && social.link !== "#").map((social, idx) => {
                      const IconComponent = social.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (social.link) {
                              window.open(social.link, "_blank", "noopener,noreferrer");
                            }
                          }}
                          className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-950 hover:border-zinc-300 transition-colors bg-white shadow-sm"
                          aria-label={`Visit ${social.label}`}
                        >
                          <IconComponent className="h-4 w-4" />
                        </button>
                      );
                    })}
                    {username && (
                      <button
                        onClick={() => toast.info(`Visiting profile ${username}...`)}
                        className="bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 border border-zinc-200 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors ml-1 shadow-sm font-sans"
                      >
                        {username}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Stats Bar Grid (Bottom of Right Column) */}
          {statsItems.length > 0 && (
            <div className="grid grid-cols-2 2xl:grid-cols-4 gap-y-6 2xl:gap-y-0 mt-8 pt-8 border-t border-zinc-200">
              {statsItems.map((stat: any, idx: number) => {
                const displayValue = stat.value;
                const hasSpace = typeof displayValue === "string" && displayValue.includes(" ");
                return (
                  <div
                    key={idx}
                    className={cn(
                      "flex flex-col gap-1.5 justify-between pr-4 relative",
                      idx % 2 === 0 ? "pr-4 border-r border-zinc-200" : "pl-4",
                      "2xl:px-6 2xl:first:pl-0 2xl:last:pr-0 2xl:border-r 2xl:border-zinc-200 2xl:last:border-r-0"
                    )}
                  >
                    <div>
                      <span className="text-2xl md:text-[32px] font-bold text-zinc-950 tracking-tight leading-tight whitespace-pre-line">
                        {hasSpace ? displayValue.replace(" ", "\n") : displayValue}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-tight mt-1.5 block">
                        {stat.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as any)} className="w-full flex flex-col gap-6 mt-0">
        {/* Navigation Tabs */}
        <div className="w-full bg-white border-b border-zinc-200 px-6 md:px-8 flex items-center">
          <TabsList className="flex gap-8 -mb-px overflow-x-auto no-scrollbar bg-transparent p-0 h-auto rounded-none justify-start w-full">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className={cn(
                    "relative flex items-center gap-2 py-4 px-1 text-sm font-semibold transition-all outline-none rounded-none bg-transparent shadow-none border-b-2 border-transparent data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-blue-600 text-zinc-500 hover:text-zinc-800 data-[state=active]:shadow-none data-[state=active]:font-bold data-[state=active]:border-b-2 data-[state=active]:border-blue-600",
                  )}
                >
                  <IconComponent className="h-4 w-4 text-current" />
                  <span>{tab.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

      {/* {activeTab === "inventory" && (
        <div className="w-full bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8 mt-2 animate-in fade-in duration-300">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            <h3 className="text-xl font-bold text-zinc-900">Our Fleet & Inventory</h3>
          </div>
          <p className="text-xs text-zinc-500 mb-6 pl-4">
            Comprehensive production support infrastructure.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pl-4">
            {[
              { num: "01", category: "WAREHOUSES", value: "3 Locations", desc: "Hyderabad & Mumbai" },
              { num: "02", category: "PRODUCTION VEHICLES", value: "45+ Units", desc: "Vanity, Generators, Trucks" },
              { num: "03", category: "CAMERA & LIGHTS", value: "Top Brands", desc: "ARRI, Sony, Red, Cooke" },
              { num: "04", category: "PROPS & COSTUMES", value: "10,000+ SKUs", desc: "Period & Modern Assets" },
              { num: "05", category: "AUDIO STUDIOS", value: "Dolby Certified", desc: "Dubbing, Foley, Mixing" },
              { num: "06", category: "VIDEO SUITES", value: "4K Workflow", desc: "DI, Editing, VFX" },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-zinc-50/50 border border-zinc-200/60 rounded-[20px] p-5 relative overflow-hidden flex flex-col justify-between h-32 hover:shadow-md transition-shadow"
              >
                <div className="absolute top-4 right-5 text-[48px] font-black text-zinc-200/40 select-none">
                  {item.num}
                </div>
                
                <div>
                  <div className="w-6 h-1 bg-blue-600 rounded-full mb-3"></div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    {item.category}
                  </span>
                  <h4 className="text-[16px] font-bold text-zinc-900 mt-0.5">
                    {item.value}
                  </h4>
                </div>
                
                <p className="text-xs text-zinc-500 font-medium">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )} */}

      <TabsContent value="about" className="w-full mt-0 focus-visible:outline-none">
        <div className="w-full flex flex-col lg:flex-row gap-6 mt-2 animate-in fade-in duration-300">
          {/* Left Column: About Card & Fleet/Inventory Card */}
          <div className="w-full lg:flex-1 lg:max-w-[726px] flex flex-col gap-6">
            {/* About Card */}
            <div className="w-full lg:h-[298px] bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8 flex flex-col gap-4 relative overflow-hidden">
              <div className="flex items-center gap-2.5 z-10">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                <h2 className="text-xl font-bold text-zinc-900">About {title}</h2>
              </div>
              <div className="text-sm text-zinc-600 leading-relaxed space-y-4 max-w-[85%] relative z-10 pl-4">
                {aboutText ? (
                  <p className="whitespace-pre-line">{aboutText}</p>
                ) : (
                  <>
                    <p>
                      Established in {estYear}, <span className="text-zinc-900 font-medium">{title}</span> is the film industry&apos;s most comprehensive production support agency. We provide an <strong className="font-bold text-zinc-900">end-to-end ecosystem</strong> of physical assets required for film, TV, and commercial production.
                    </p>
                    <p>
                      Our massive inventory includes state-of-the-art Shooting Equipment (Cameras, Lights, Grips), Production Vehicles (Vanity Vans, Generators), fully equipped Audio/Video Studios, exclusive Shooting Locations, Period Props, and extensive Costume wardrobes.
                    </p>
                  </>
                )}
              </div>
              <Film className="absolute right-4 top-1/2 -translate-y-1/2 w-40 h-40 text-zinc-200/20 -rotate-12 pointer-events-none select-none hidden md:block" />
            </div>

            {/* Our Fleet & Inventory Section */}
            {fleetItems.length > 0 && (
              <div className="bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-[5px] h-6 bg-blue-600 rounded-full"></div>
                  <h3 className="text-2xl font-bold text-zinc-950 tracking-tight">Our Fleet & Inventory</h3>
                </div>
                <p className="text-xs text-zinc-400 mb-6 pl-[17px] font-medium">
                  Comprehensive production support infrastructure
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:pl-[17px]">
                  {fleetItems.map((item: any, idx: number) => {
                    const accentColors = [
                      "bg-blue-500",
                      "bg-sky-500"
                    ];
                    const barClass = accentColors[idx % accentColors.length];

                    return (
                      <div
                        key={idx}
                        className="w-full xl:w-[310px] h-[120px] xl:shrink-0 bg-white border border-zinc-200/80 rounded-[24px] p-5 relative overflow-hidden flex flex-col justify-center hover:shadow-md transition-all shadow-sm"
                      >
                        {/* Colored horizontal top bar */}
                        <div className={cn("w-6 h-1 rounded-full mb-3", barClass)} />

                        {/* Background Number (large, top-right aligned and clipped) */}
                        <div className="absolute top-[-10px] right-[-10px] text-[100px] font-black text-[#F4F4F6] select-none leading-none pointer-events-none font-sans tracking-tighter">
                          {item.num}
                        </div>

                        {/* Tag & Title */}
                        <div className="flex flex-col gap-1 z-10">
                          {item.category && (
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider leading-none">
                              {item.category}
                            </span>
                          )}
                          <h4 className="text-[16px] font-bold text-zinc-950 mt-0.5 leading-snug truncate">
                            {item.value}
                          </h4>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-zinc-500 font-medium z-10 mt-1 leading-normal pr-8 line-clamp-2">
                          {item.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Why Partner With Us Section */}
            {portfolioData?.profile_outline?.work_with_us && portfolioData.profile_outline.work_with_us.length > 0 && (
              <div className="bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-[5px] h-6 bg-blue-600 rounded-full"></div>
                  <h3 className="text-2xl font-bold text-zinc-950 tracking-tight">Why Partner With Us?</h3>
                </div>
                <p className="text-xs text-zinc-400 mb-6 pl-[17px] font-medium">
                  Four key pillars defining our service excellence
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:pl-[17px]">
                  {portfolioData.profile_outline.work_with_us.map((item: any, idx: number) => {
                    const accentColors = [
                      "bg-blue-500",
                      "bg-sky-500"
                    ];
                    const barClass = accentColors[idx % accentColors.length];
                    const numStr = String(idx + 1).padStart(2, "0");

                    return (
                      <div
                        key={idx}
                        className="w-full xl:w-[310px] h-[120px] xl:shrink-0 bg-white border border-zinc-200/80 rounded-[24px] p-5 relative overflow-hidden flex flex-col justify-center hover:shadow-md transition-all shadow-sm"
                      >
                        {/* Colored horizontal top bar */}
                        <div className={cn("w-6 h-1 rounded-full mb-3", barClass)} />

                        {/* Background Number (large, top-right aligned and clipped) */}
                        <div className="absolute top-[-10px] right-[-10px] text-[100px] font-black text-[#F4F4F6] select-none leading-none pointer-events-none font-sans tracking-tighter">
                          {numStr}
                        </div>

                        {/* Tag & Title */}
                        <div className="flex flex-col gap-1 z-10">
                          {item.subtitle && (
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider leading-none">
                              {item.subtitle}
                            </span>
                          )}
                          <h4 className="text-[16px] font-bold text-zinc-950 mt-0.5 leading-snug truncate">
                            {item.title}
                          </h4>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-zinc-500 font-medium z-10 mt-1 leading-normal pr-8 line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Contact Info Card */}
          <div className="w-full lg:w-[347px] lg:shrink-0 h-fit lg:h-[333px] bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 flex flex-col gap-5">
            <h3 className="text-lg font-bold text-zinc-950 px-1">Rental Desk</h3>
            <div className="flex flex-col gap-6 mt-1">
              {/* Main Warehouse */}
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-900 leading-tight">Main Warehouse</h4>
                  <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                    {address}
                  </p>
                  <button
                    onClick={() => toast.info("Showing map view...")}
                    className="text-xs text-blue-600 font-bold hover:underline mt-2 flex items-center gap-1"
                  >
                    View on Map <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Quotations */}
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-900 leading-tight">Quotations</h4>
                  {email ? (
                    <a href={`mailto:${email}`} className="text-xs text-blue-600 hover:text-blue-800 hover:underline mt-1 block font-bold">
                      {email}
                    </a>
                  ) : (
                    <span className="text-xs text-zinc-400 mt-1 block font-medium">Not provided</span>
                  )}
                </div>
              </div>

              {/* Or Call */}
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-900 leading-tight">Or Call</h4>
                  {phone ? (
                    <a href={`tel:${phone}`} className="text-xs text-zinc-950 hover:text-zinc-900 transition-colors mt-1 block font-bold">
                      {phone}
                    </a>
                  ) : (
                    <span className="text-xs text-zinc-400 mt-1 block font-medium">Contact unavailable</span>
                  )}
                  <p className="text-[10px] text-zinc-400 mt-0.5 uppercase tracking-wider">MON-SAT, 9AM - 7PM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="projects" className="w-full mt-0 focus-visible:outline-none">
        {(() => {
        if (isLoading) {
          return (
            <div className="w-full bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8 mt-2 animate-in fade-in duration-300 flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-6 mb-2 animate-pulse">
                <div className="space-y-2 flex-1">
                  <div className="h-6 bg-zinc-200 rounded w-1/4" />
                  <div className="h-4 bg-zinc-100 rounded w-1/3" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-8 bg-zinc-100 rounded-full w-40" />
                  <div className="h-8 bg-zinc-100 rounded-full w-20" />
                </div>
              </div>
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex flex-col md:flex-row md:items-center justify-between p-4 md:p-5 rounded-[20px] border border-zinc-200 bg-white animate-pulse gap-4">
                  <div className="flex items-center">
                    <div className="w-24 h-12 bg-zinc-100 rounded-lg" />
                    <div className="h-10 w-px bg-zinc-200 mx-5 hidden md:block" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-zinc-100 rounded w-1/3" />
                    <div className="h-3 bg-zinc-100 rounded w-1/4" />
                  </div>
                  <div className="h-10 bg-zinc-100 rounded w-24 hidden md:block" />
                </div>
              ))}
            </div>
          );
        }

        const activeProductions = apiFilmography.length > 0
          ? apiFilmography.map((p: any) => ({
              title: p.project_title || p.title || "Untitled Project",
              month: p.month || "Unknown",
              year: p.year ? String(p.year) : "Unknown",
              services: p.stats || p.services || p.character_name || p.role || "Services Rendered",
              client: p.production || p.client || p.productionHouse || "Client",
              status: p.status || "Completed",
              image: p.image || "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=300&q=80",
              watchUrl: p.project_link || p.watchUrl || "#",
              award: p.award || p.awards,
            }))
          : projects.map((p: any) => ({
              title: p.title,
              month: p.month || "OCTOBER",
              year: p.year,
              services: p.role || p.services || "Services Rendered",
              client: p.client || p.production || "Client",
              status: p.status || "Completed",
              image: p.image,
              watchUrl: p.watchUrl || "#",
              award: p.award,
            }));

        const filtered = activeProductions.filter((p: any) => 
          p.title.toLowerCase().includes(projectSearchQuery.toLowerCase()) ||
          p.services.toLowerCase().includes(projectSearchQuery.toLowerCase()) ||
          p.client.toLowerCase().includes(projectSearchQuery.toLowerCase())
        );

        return (
          <div className="w-full bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8 mt-2 animate-in fade-in duration-300">
            {/* Header row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-6 mb-6">
              <div>
                <h3 className="text-xl font-bold text-zinc-950">Active Productions</h3>
                <p className="text-xs text-zinc-500 mt-1">
                  Manage and track the films currently serviced by the agency.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={projectSearchQuery}
                    onChange={(e) => setProjectSearchQuery(e.target.value)}
                    placeholder="Search projects..."
                    className="pl-9 pr-4 py-1.5 bg-zinc-50 border border-zinc-200 rounded-full text-xs text-zinc-850 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-600 w-56 transition-all"
                  />
                </div>
                <Button
                  variant="outline"
                  className="rounded-full border border-zinc-200 px-4 py-1.5 h-8 text-xs font-semibold text-zinc-700 hover:text-zinc-900 bg-white flex items-center gap-1.5 shadow-sm"
                  onClick={() => toast.info("Filter clicked")}
                >
                  <Filter className="h-3.5 w-3.5" />
                  Filter
                </Button>
              </div>
            </div>

            {/* List of cards */}
            <div className="flex flex-col gap-4">
              {filtered.length > 0 ? (
                filtered.map((project: any, i: number) => (
                  <div
                    key={i}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 md:p-5 rounded-[20px] border border-zinc-200 bg-white hover:shadow-md transition-all gap-4"
                  >
                    {/* Left: Date info */}
                    <div className="flex items-center">
                      <div className="w-24 shrink-0 flex flex-col items-center text-center">
                        <span className="text-[10px] font-bold text-zinc-400 tracking-wider uppercase">
                          {project.month}
                        </span>
                        <span className="text-2xl font-black text-zinc-950 tracking-tight mt-0.5">
                          {project.year}
                        </span>
                      </div>
                      
                      {/* Vertical line divider */}
                      <div className="h-10 w-px bg-zinc-200 mx-5 hidden md:block" />
                    </div>

                    {/* Middle-Left: Title, details, award */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-zinc-900 text-[17px] leading-snug">
                        {project.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                        <span className="text-xs text-zinc-500 font-medium">
                          {project.services}
                        </span>
                        {project.award && (
                          <div className="flex items-center gap-1 bg-zinc-100 text-zinc-600 border border-zinc-200/50 rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                            <Award className="h-3 w-3 text-zinc-500" />
                            <span>{project.award}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Middle-Right: Client name, status, watch link */}
                    <div className="flex items-center justify-between md:justify-end gap-12 text-right md:w-[260px] shrink-0">
                      <div className="flex flex-col items-start md:items-end text-left md:text-right">
                        <span className="font-bold text-sm text-zinc-800">
                          {project.client}
                        </span>
                        <span className="text-[9px] font-bold tracking-wider text-zinc-400 uppercase mt-0.5">
                          {project.status}
                        </span>
                        <a
                          href={project.watchUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            toast.info(`Opening stream for ${project.title}...`);
                          }}
                          className="text-xs text-blue-600 font-bold hover:underline mt-1.5 flex items-center gap-1"
                        >
                          Watch
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>

                    {/* Right: Image thumbnail */}
                    <div className="w-24 aspect-[1.58] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200/50 shrink-0">
                      <ImageWithFallback
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-zinc-400 text-sm">
                  No active productions match your search query.
                </div>
              )}
            </div>
          </div>
        );
        })()}
      </TabsContent>

      {/* {activeTab === "awards" && (
        <div className="w-full bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8 mt-2 animate-in fade-in duration-300">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            <h3 className="text-xl font-bold text-zinc-900">Awards & Recognition</h3>
          </div>
          <p className="text-xs text-zinc-500 mb-6 pl-4">
            Highlights of our studio&apos;s industry achievements and milestones.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pl-4">
            {awards.map((award, i) => (
              <div
                key={i}
                className="p-5 rounded-[20px] border border-zinc-200/60 bg-zinc-50/30 flex gap-4 items-start hover:shadow-md transition-all group"
              >
                <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-blue-600 shrink-0">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <Badge className="bg-blue-50 text-blue-600 border-none font-bold text-[10px] uppercase tracking-wider mb-2">
                    {award.year}
                  </Badge>
                  <h4 className="font-bold text-base text-zinc-900 leading-tight">
                    {award.title}
                  </h4>
                  <p className="text-xs text-zinc-500 mt-1 font-medium">
                    {award.org}
                  </p>
                  {award.project && (
                    <p className="text-xs text-blue-600 font-bold mt-2 uppercase tracking-wide">
                      Project: {award.project}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )} */}

      <TabsContent value="team" className="w-full mt-0 focus-visible:outline-none">
        {(() => {
          const activeTeam = apiTeam.length > 0
            ? apiTeam.map((member: any) => {
                const rawExp = member.exp !== undefined && member.exp !== null ? member.exp : member.experience;
                const formattedExp = (() => {
                  if (rawExp === undefined || rawExp === null || rawExp === "") return "N/A";
                  if (typeof rawExp === "number") return `${rawExp} Yr${rawExp !== 1 ? "s" : ""}`;
                  const expStr = String(rawExp).trim();
                  if (/^\d+$/.test(expStr)) return `${expStr} Yrs`;
                  return expStr;
                })();

                return {
                  name: member.name || member.full_name || "Unnamed Member",
                  role: member.role || member.designation || "Staff",
                  exp: formattedExp,
                  image: member.image || member.avatar || member.profile_image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
                };
              })
            : team;

          return (
            <div className="w-full bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8 mt-2 animate-in fade-in duration-300">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                <h3 className="text-xl font-bold text-zinc-950">Meet the Team</h3>
              </div>
              <p className="text-xs text-zinc-500 mb-6 pl-4">
                The experts managing your production needs.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pl-4">
                {activeTeam.length > 0 ? (
                  activeTeam.map((member: any, i: number) => (
                    <div
                      key={i}
                      className="bg-white rounded-[24px] border border-zinc-200 overflow-hidden flex flex-col hover:shadow-md transition-all group"
                    >
                      {/* Image */}
                      <div className="aspect-square w-full overflow-hidden bg-zinc-100 relative">
                        <ImageWithFallback
                          src={member.image}
                          alt={member.name}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1 p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center w-full gap-2">
                            <h4 className="font-bold text-[16px] text-zinc-950 truncate">
                              {member.name}
                            </h4>
                            <span className="text-[10px] font-bold text-zinc-500 border border-zinc-200 rounded-full px-2 py-0.5 whitespace-nowrap bg-zinc-50">
                              {member.exp}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500 font-medium mt-1">
                            {member.role}
                          </p>
                        </div>

                        <div>
                          {/* Divider line */}
                          <div className="h-px bg-zinc-100 my-4" />

                          {/* Footer Row */}
                          <div
                            onClick={() => toast.info(`Viewing profile for ${member.name}...`)}
                            className="flex items-center justify-between text-xs font-semibold text-zinc-500 hover:text-zinc-800 transition-colors cursor-pointer"
                          >
                            <span>View Profile</span>
                            <div className="h-6 w-6 rounded-full bg-zinc-50 hover:bg-zinc-100 flex items-center justify-center border border-zinc-200 text-zinc-500 shadow-sm">
                              <ChevronRight className="h-3.5 w-3.5" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-zinc-400 text-sm col-span-full">
                    No team members listed.
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </TabsContent>

      {/* {activeTab === "reviews" && (
        <div className="w-full bg-white rounded-[24px] border border-zinc-200/80 shadow-sm p-6 md:p-8 mt-2 animate-in fade-in duration-300">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            <h3 className="text-xl font-bold text-zinc-900">Customer Reviews</h3>
          </div>
          <p className="text-xs text-zinc-500 mb-6 pl-4">
            What industry professionals say about their experience with us.
          </p>

          <div className="flex flex-col gap-5 pl-4">
            {[
              {
                reviewer: "Rajesh Kumar",
                role: "Executive Producer",
                rating: 5,
                comment: "Absolutely top-notch facility. The Dolby Atmos mixing suite is one of the best in the country. Highly professional team and smooth workflow.",
                date: "2 weeks ago",
                avatarBg: "bg-blue-100 text-blue-600"
              },
              {
                reviewer: "Priya Sharma",
                role: "Film Director",
                rating: 5,
                comment: "We completed our entire sound post-production here. The acoustic treatment is perfect, and the equipment list is unmatched.",
                date: "1 month ago",
                avatarBg: "bg-emerald-100 text-emerald-600"
              },
              {
                reviewer: "Vikram Rathore",
                role: "Line Producer",
                rating: 4,
                comment: "Great experience booking their cameras and vanity vans. Everything was in excellent condition, and the on-site support was very prompt.",
                date: "2 months ago",
                avatarBg: "bg-purple-100 text-purple-600"
              }
            ].map((review, i) => (
              <div
                key={i}
                className="p-5 rounded-[20px] border border-zinc-200/60 bg-zinc-50/30 flex gap-4 hover:shadow-md transition-all"
              >
                <div className={cn("h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-sm", review.avatarBg)}>
                  {review.reviewer.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm leading-tight">
                        {review.reviewer}
                      </h4>
                      <p className="text-xs text-zinc-400 font-medium mt-0.5">
                        {review.role}
                      </p>
                    </div>
                    <span className="text-xs text-zinc-400 font-medium">
                      {review.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 mt-2">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={cn(
                          "h-3.5 w-3.5",
                          idx < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-zinc-200"
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-600 mt-3 leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )} */}
      </Tabs>
    </div>
  );
}
