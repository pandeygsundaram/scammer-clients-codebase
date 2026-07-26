"use client";

import React, { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  BookOpen,
  ExternalLink,
  Facebook,
  Film,
  Instagram,
  Link,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Share,
  Share2,
  Smile,
  Star,
  UserCog,
  Video,
  X,
  Youtube,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImageWithFallback } from "@/features/budget/rental/components/ImageWithFallback";
import { api } from "@/lib/api/client";
import {
  useGetTalentByUserIdQuery,
  useGetTalentsQuery,
} from "@/features/audition/lib/api/queries";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import OfferLetter from "./OfferLetter";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ABOUT_FIELDS,
  EXPERIENCE_FIELDS,
  getLanguages,
  LANGUAGE_LEVEL_MAP,
  PHYSICAL_FIELDS,
} from "./constants";
import Overview from "./TalentProfile/Overview";
import ExpFilm from "./TalentProfile/ExpFilm";
import Business from "./TalentProfile/Business";
import Review from "./TalentProfile/Review";
import BookingModal from "./TalentProfile/BookingModal";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useBudgetStore } from "@/store/useBudgetStore";
import { cartAPI } from "@/lib/api/cart";
import { useCartStore } from "@/store/useCartStore";
import { format, addDays } from "date-fns";
import { useTalentLookups, resolveLookupName } from "./useTalentLookups";

interface TalentProps {
  selectedTalent: any;
  setSelectedTalent: any;
  /** When true, auto-opens the "Add to Budget List" dialog once the talent's
   * detail (with billing rates) has loaded. Used by the Talent Database
   * "Add Budget" CTA so it opens the same modal as the profile's Budget List. */
  openBudgetOnMount?: boolean;
}

export default function TalentProfile({
  selectedTalent,
  setSelectedTalent,
  openBudgetOnMount,
}: TalentProps) {
  const [userData, setUserData] = useState<any>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [orientedGallery, setOrientedGallery] = useState<
    { image: string; orientation: "portrait" | "landscape"; index: number }[]
  >([]);
  const { selectedMovie } = useAuditionStore((state) => state);
  // Shared lookups to resolve gender / city / state ids to display names.
  const { stateMap, cityMap, genderMap } = useTalentLookups();

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedBookingType, setSelectedBookingType] = useState<"daily" | "monthly" | "project">("daily");
  const [selectedRateData, setSelectedRateData] = useState<any>(null);

  // Budget-list integration. The picker dialog opens when the "Budget
  // List" CTA is clicked; the user picks a budget list AND a billing
  // rate, then we POST to the marketing-budget endpoint via the shared
  // store action. The previous implementation here was a `toast.success`
  // stub; before that it implicitly used the store's `activeListId`.
  const {
    addCastCrewToBudget,
    lists: budgetLists,
    activeListId: activeBudgetId,
  } = useBudgetStore();
  const [isAddToBudgetOpen, setIsAddToBudgetOpen] = useState(false);
  const [selectedBudgetRateId, setSelectedBudgetRateId] = useState<string>("");
  // Which budget list to add this talent to. Defaults to whatever's
  // active in the store (so the previous one-click flow still works),
  // but the dialog now exposes a dropdown so the user can pick any of
  // the project's budget lists explicitly.
  const [selectedBudgetListId, setSelectedBudgetListId] = useState<string>("");
  const [isAddingToBudget, setIsAddingToBudget] = useState(false);

  // "Add Budget" from a Talent Database card opens this profile with the budget
  // dialog already up. Wait for the talent detail (userData) to load so the
  // billing rates are available, then open once.
  const budgetAutoOpened = useRef(false);
  useEffect(() => {
    if (openBudgetOnMount && userData && !budgetAutoOpened.current) {
      budgetAutoOpened.current = true;
      setIsAddToBudgetOpen(true);
    }
  }, [openBudgetOnMount, userData]);

  // Reset / pre-fill the budget-list selection whenever the dialog opens.
  // Default order: active list first, else the first list returned by
  // the store. If neither exists the Add button stays disabled.
  useEffect(() => {
    if (!isAddToBudgetOpen) return;
    const defaultId =
      activeBudgetId ?? budgetLists[0]?.id ?? "";
    setSelectedBudgetListId(defaultId);
  }, [isAddToBudgetOpen, activeBudgetId, budgetLists]);

  const selectedBudgetName =
    budgetLists.find((l) => l.id === selectedBudgetListId)?.name ?? "";

  async function handleConfirmAddToBudget() {
    const userId = userData?.user?.id;
    const rates = userData?.payment_details?.bill_rates ?? [];
    const rateId = selectedBudgetRateId || rates[0]?.id;
    if (!userId) {
      toast.error(
        "This talent isn't linked to a registered user yet - can't add to a budget list",
      );
      return;
    }
    if (!rateId) {
      toast.error("This talent has no billing rates configured");
      return;
    }
    if (!selectedBudgetListId) {
      toast.error("Pick a budget list first");
      return;
    }
    setIsAddingToBudget(true);
    try {
      const ok = await addCastCrewToBudget(
        String(userId),
        String(rateId),
        selectedBudgetListId,
      );
      if (ok) {
        toast.success(
          `${userData?.user?.full_name || userData?.screen_name || "Talent"} added to ${selectedBudgetName || "budget"}`,
        );
        setIsAddToBudgetOpen(false);
        setSelectedBudgetRateId("");
      } else {
        toast.error("Failed to add to budget. Please try again.");
      }
    } finally {
      setIsAddingToBudget(false);
    }
  }

  const normalizedRates = React.useMemo(() => {
    if (!userData?.payment_details?.bill_rates) return {};
    return (userData.payment_details.bill_rates || []).reduce(
      (acc: any, rate: any) => {
        if (rate.billing_type === "per_day") {
          acc.daily = {
            id: rate.id,
            rate: Number(rate.daily_rate || 0),
            negotiable: rate.rate_is_negotiable,
          };
        }
        if (rate.billing_type === "per_month") {
          acc.monthly = {
            id: rate.id,
            total: Number(rate.monthly_retainer || 0),
            days: rate.duration_days || 30,
            negotiable: rate.retainer_is_negotiable,
          };
        }
        if (rate.billing_type === "per_project") {
          acc.project = {
            id: rate.id,
            total: Number(rate.total_project_fee || 0),
            days: rate.duration_days || 45,
            negotiable: rate.rate_is_negotiable,
          };
        }
        return acc;
      },
      {}
    );
  }, [userData]);

  const { addCastCrewToCart } = useCartStore();
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const handleAddToCartDirect = async () => {
    const firstAvailable = normalizedRates.daily || normalizedRates.monthly || normalizedRates.project;
    if (!firstAvailable) {
      toast.error("No billing rates available for this talent");
      return;
    }

    setIsAddingToCart(true);
    try {
      const today = new Date();
      const tomorrow = addDays(today, 1);
      
      await addCastCrewToCart({
        item_type: "cast_crew",
        user_account: userData?.user_account_id || userData?.id,
        billing_rate: firstAvailable.id,
        from_date: format(today, "yyyy-MM-dd"),
        to_date: format(tomorrow, "yyyy-MM-dd"),
        talent_name: userData?.user?.full_name || userData?.screen_name
      });
    } catch (error: any) {
      // Error handled in store
    } finally {
      setIsAddingToCart(false);
    }
  };

  console.log("USER DATAAAAA", userData);

  useEffect(() => {
    if (!userData?.gallery?.length) return;

    const loadImages = async () => {
      const results = await Promise.all(
        userData.gallery.map(
          (img: any, index: number) =>
            new Promise((resolve) => {
              const image = new window.Image();
              image.src = img.image;

              image.onload = () => {
                resolve({
                  ...img,
                  index,
                  orientation:
                    image.height > image.width ? "portrait" : "landscape",
                });
              };

              image.onerror = () => {
                resolve({
                  ...img,
                  index,
                  orientation: "landscape", // fallback
                });
              };
            }),
        ),
      );

      setOrientedGallery(results as any);
    };

    loadImages();
  }, [userData?.gallery]);

  const { data, isLoading } = useGetTalentByUserIdQuery(selectedTalent.id);

  const portraitPhotos = orientedGallery.filter(
    (img) => img.orientation === "portrait",
  );

  const landscapePhotos = orientedGallery.filter(
    (img) => img.orientation === "landscape",
  );

  useEffect(() => {
    setUserData(data?.data || data);
  }, [data]);

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const lightboxImages = React.useMemo(() => {
    const main = userData?.image ? [userData.image] : [];
    const gallery = (userData?.gallery || []).map((g: any) => g.image);
    return [...main, ...gallery].filter(Boolean);
  }, [userData]);

  const visiblePortraits = portraitPhotos.slice(0, 4); // first row
  const visibleLandscapes = landscapePhotos.slice(0, 2); // second row

  const getVisibleThumbnails = () => {
    const total = lightboxImages.length;
    const offsets = [-2, -1, 0, 1, 2];

    return offsets.map((offset) => {
      const index = (currentPhotoIndex + offset + total) % total;

      return {
        src: lightboxImages[index],
        index,
        offset,
      };
    });
  };

  const hasMorePhotos = portraitPhotos.length > 4 || landscapePhotos.length > 2;

  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setCurrentPhotoIndex((prev) =>
          prev === lightboxImages.length - 1 ? 0 : prev + 1,
        );
      }

      if (e.key === "ArrowLeft") {
        setCurrentPhotoIndex((prev) =>
          prev === 0 ? lightboxImages.length - 1 : prev - 1,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, lightboxImages.length]);
  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="flex items-center gap-4 px-8 py-4 border-b border-zinc-200 sticky top-0 bg-white z-30">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedTalent(null)}
            className="rounded-full hover:bg-zinc-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="animate-pulse flex flex-col gap-1">
            <div className="h-6 bg-zinc-200 rounded w-48" />
            <div className="h-4 bg-zinc-100 rounded w-32" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 animate-pulse">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8 space-y-6">
              <div className="h-64 bg-zinc-200 rounded-xl" />
              <div className="h-40 bg-zinc-100 rounded-xl" />
            </div>
            <div className="col-span-4 space-y-6">
              <div className="h-80 bg-zinc-200 rounded-xl" />
              <div className="h-32 bg-zinc-100 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center gap-4 px-8 py-4 border-b border-zinc-200 sticky top-0 bg-white z-30">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSelectedTalent(null)}
          className="rounded-full hover:bg-zinc-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h2 className="text-xl font-bold text-zinc-900">
            {userData?.user?.full_name || userData?.screen_name || "Talent Profile"}
          </h2>
          <p className="text-xs text-zinc-500">
            {userData?.user?.department?.name || "Artist"} • {userData?.city || "Location N/A"}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <Dialog open={isLightboxOpen} onOpenChange={setIsLightboxOpen}>
          <DialogContent className="!max-w-[50vw] w-[50vw] p-0 bg-black/95 border-none text-white overflow-hidden">
            <DialogHeader className="sr-only">
              <DialogTitle>Photo View</DialogTitle>
              <DialogDescription>
                Viewing photo {currentPhotoIndex + 1} of{" "}
                {lightboxImages.length}
              </DialogDescription>
            </DialogHeader>

            <div className="relative w-full h-[80vh] flex items-center justify-center">
              {lightboxImages.length > 0 && (
                <div className="relative w-full h-full rounded-lg flex items-center justify-center">
                  {lightboxImages.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentPhotoIndex((prev) =>
                          prev === 0 ? lightboxImages.length - 1 : prev - 1,
                        );
                      }}
                      className="absolute left-4 z-40 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                    >
                      <ChevronLeft className="w-8 h-8" />
                    </button>
                  )}

                  <img
                    src={lightboxImages[currentPhotoIndex]}
                    alt={`Gallery photo ${currentPhotoIndex + 1}`}
                    className="max-w-full max-h-full object-contain select-none"
                  />
                  {/* Mac Dock Style Thumbnail Strip */}
                  {lightboxImages.length > 1 && (
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-end gap-3 px-4 py-2 bg-black/40 backdrop-blur rounded-xl">
                      {getVisibleThumbnails().map((item, i) => {
                        const isCenter = item.offset === 0;

                        return (
                          <img
                            key={i}
                            src={item.src}
                            onClick={() => setCurrentPhotoIndex(item.index)}
                            className={`cursor-pointer rounded-sm object-cover transition-all duration-300 
            ${isCenter ? "w-10 h-10 scale-110 ring-1 ring-white" : "w-10 h-10 opacity-80 hover:opacity-100"}`}
                          />
                        );
                      })}
                    </div>
                  )}

                  {lightboxImages.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentPhotoIndex((prev) =>
                          prev === lightboxImages.length - 1 ? 0 : prev + 1,
                        );
                      }}
                      className="absolute right-4 z-40 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                    >
                      <ChevronRight className="w-8 h-8" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>



        <div className="p-0 pb-20">
            {/* Photo Gallery Section */}
            <div id="photo-gallery" className="px-8 pt-6 pb-4 bg-white">
              <div className="flex gap-2">
                {/* Large Featured Photo */}
                <div
                  className="w-64 h-80 flex-shrink-0 overflow-hidden cursor-pointer hover:border-[#5B8DEF] transition-colors"
                  onClick={() => {
                    setCurrentPhotoIndex(0);
                    setIsLightboxOpen(true);
                  }}
                >
                  <ImageWithFallback
                    src={userData?.image}
                    className="w-full h-full object-cover"
                    alt={userData?.user?.full_name || "Talent"}
                  />
                </div>

                {/* Photo Gallery */}
                <div className="flex-1 space-y-2">
                  {/* Row 1 - Portrait */}
                  {visiblePortraits.length > 0 && (
                    <div className="grid grid-cols-4 gap-2">
                      {visiblePortraits.map((img: any, i: number) => (
                        <div
                          key={`portrait-${i}`}
                          className="aspect-[3/4] overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF]"
                          onClick={() => {
                            setCurrentPhotoIndex(img.index);
                            setIsLightboxOpen(true);
                          }}
                        >
                          <img
                            src={img.image}
                            className="w-full h-full object-cover"
                            alt="Portrait"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Row 2 - Landscape */}
                  {visibleLandscapes.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {visibleLandscapes.map((img: any, i: number) => (
                        <div
                          key={`landscape-${i}`}
                          className="aspect-[16/10] overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF]"
                          onClick={() => {
                            setCurrentPhotoIndex(img.index);
                            setIsLightboxOpen(true);
                          }}
                        >
                          <img
                            src={img.image}
                            className="w-full h-full object-cover"
                            alt="Landscape"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              </div>

              {/* View All — sits below the whole photo row so it doesn't
                  float beside the featured photo when the gallery is empty. */}
              <button
                onClick={() => setIsLightboxOpen(true)}
                className="mt-3 text-sm text-[#5B8DEF] hover:underline text-left font-medium"
              >
                View All Photos
              </button>
            </div>

            {/* Header Section */}
            <div className="px-8 pb-6 bg-white border-b border-zinc-200">
              <div className="flex items-start justify-between gap-6">
                {/* Left: Name and Info */}
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-zinc-900 mb-1">
                    {/* <h2> */}
                    {userData?.user?.full_name ||
                      userData?.screen_name ||
                      "Unnamed Talent"}
                  </h2>
                  {/* </h2> */}

                  {/* Professional Roles */}
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Badge
                      variant="secondary"
                      className="bg-[#007FFF]/10 text-[#007FFF] hover:bg-[#007FFF]/20 border-0 rounded-md px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide"
                    >
                      {userData?.user_type}
                    </Badge>
                    <span className="text-zinc-400">·</span>
                    <span className="text-[#5B8DEF] font-medium">
                      {userData?.user?.department &&
                        userData?.user?.department.name}
                    </span>
                    {/* <span className="text-zinc-400">·</span>
                    <div className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="font-semibold">{userData?.user?.rating}</span>
                    </div> */}
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-3 mb-3 text-sm text-zinc-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-zinc-500" />
                      <span>
                        {[
                          resolveLookupName(
                            (data?.data || data)?.city,
                            cityMap,
                          ),
                          resolveLookupName(
                            (data?.data || data)?.state,
                            stateMap,
                          ),
                        ]
                          .filter(Boolean)
                          .join(", ") || "Location N/A"}
                      </span>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center gap-2 text-zinc-700">
                      <UserCog className="w-4 h-4 text-zinc-500" />
                      <span className="font-medium">Gender:</span>
                      <span>
                        {resolveLookupName(userData?.user?.gender, genderMap) ||
                          "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Social Media & Action Buttons */}
                <div className="flex flex-col gap-4 min-w-[180px]">
                  <div className="flex items-center gap-3">
                    <a href={userData?.youtube_channel} target="_blank">
                      <button className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center hover:opacity-90">
                        <Share2 className="w-3.5 h-3.5 text-white" />
                      </button>
                    </a>

                    {/* Social icons - only links the user actually filled,
                        shown in a fixed priority order and capped at 4 so the
                        card stays compact. Priority: Instagram, IMDb, YouTube,
                        X, Wikipedia, Facebook, Showreel/Demo Reel. */}
                    {(() => {
                      const socialIcons = [
                        {
                          key: "instagram",
                          url: userData?.instagram,
                          label: "Instagram",
                          Icon: Instagram,
                          btn: "bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF]",
                          icon: "text-white",
                        },
                        {
                          key: "imdb",
                          url: userData?.imdb_profile,
                          label: "IMDb",
                          Icon: Film,
                          btn: "bg-[#F5C518]",
                          icon: "text-black",
                        },
                        {
                          key: "youtube",
                          url: userData?.youtube_channel,
                          label: "YouTube",
                          Icon: Youtube,
                          btn: "bg-[#FF0000]",
                          icon: "text-white fill-white",
                        },
                        {
                          key: "x",
                          url: userData?.twitter,
                          label: "X",
                          Icon: X,
                          btn: "bg-black",
                          icon: "text-white",
                        },
                        {
                          key: "wikipedia",
                          url: userData?.wiki_link,
                          label: "Wikipedia",
                          Icon: BookOpen,
                          btn: "bg-zinc-800",
                          icon: "text-white",
                        },
                        {
                          key: "facebook",
                          url: userData?.facebook_page,
                          label: "Facebook",
                          Icon: Facebook,
                          btn: "bg-[#1877F2]",
                          icon: "text-white fill-white",
                        },
                        {
                          key: "showreel",
                          url: userData?.agency_showreel,
                          label: "Showreel / Demo Reel",
                          Icon: Video,
                          btn: "bg-zinc-900",
                          icon: "text-white",
                        },
                      ]
                        .filter((s) => !!s.url && String(s.url).trim() !== "")
                        .slice(0, 4);

                      if (socialIcons.length === 0) return null;

                      return (
                        <div className="flex items-center gap-3 border-l-2 border-zinc-300 pl-3">
                          {socialIcons.map(
                            ({ key, url, label, Icon, btn, icon }) => (
                              <a
                                key={key}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                title={label}
                              >
                                <button
                                  className={`w-8 h-8 rounded-full ${btn} flex items-center justify-center hover:opacity-90`}
                                >
                                  <Icon className={`w-3.5 h-3.5 ${icon}`} />
                                </button>
                              </a>
                            ),
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      className="w-full border-[#5B8DEF] text-[#5B8DEF] hover:bg-[#5B8DEF] hover:text-white font-semibold"
                    >
                      Add to List
                    </Button>

                    <Button className="w-full bg-[#5B8DEF] hover:bg-[#4A7BD8] text-white font-semibold">
                      Send Msg
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabbed Content */}
            <Tabs defaultValue="overview" className="w-full">
              <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-8">
                <TabsList className="h-auto bg-transparent w-full justify-start gap-6 p-0">
                  <TabsTrigger
                    value="overview"
                    className="h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-[#5B8DEF] data-[state=active]:bg-transparent px-0 text-sm font-semibold text-zinc-600 data-[state=active]:text-[#5B8DEF] shadow-none"
                  >
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="experience"
                    className="h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-[#5B8DEF] data-[state=active]:bg-transparent px-0 text-sm font-semibold text-zinc-600 data-[state=active]:text-[#5B8DEF] shadow-none"
                  >
                    Experience & Filmography
                  </TabsTrigger>
                  <TabsTrigger
                    value="business"
                    className="h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-[#5B8DEF] data-[state=active]:bg-transparent px-0 text-sm font-semibold text-zinc-600 data-[state=active]:text-[#5B8DEF] shadow-none"
                  >
                    Business
                  </TabsTrigger>
                  <TabsTrigger
                    value="review"
                    className="h-14 rounded-none border-b-2 border-transparent data-[state=active]:border-[#5B8DEF] data-[state=active]:bg-transparent px-0 text-sm font-semibold text-zinc-600 data-[state=active]:text-[#5B8DEF] shadow-none"
                  >
                    Review
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="px-8 py-8 space-y-10 bg-white pb-24">
                {/* OVERVIEW TAB */}
                <TabsContent value="overview" className="m-0">
                  <Overview userData={userData} />
                </TabsContent>

                {/* EXPERIENCE & FILMOGRAPHY TAB */}
                <TabsContent value="experience" className="m-0">
                  <ExpFilm userData={userData} />
                </TabsContent>

                {/* BUSINESS TAB */}
                <TabsContent value="business" className="m-0">
                  <Business 
                    userData={userData} 
                    setIsBookingModalOpen={setIsBookingModalOpen}
                    setSelectedBookingType={setSelectedBookingType}
                    setSelectedRateData={setSelectedRateData}
                  />
                </TabsContent>

                {/* REVIEW TAB */}
                <TabsContent value="review" className="m-0">
                  <Review userData={userData} />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>

      {/* Fixed Full-Width Footer with Equal Width Buttons */}
      <div className="sticky bottom-0 w-full border-t border-zinc-200 bg-white z-50">
        <div className="px-8 py-4">
          <div className="flex items-center gap-4 w-full">
            <Button
              className="flex-1 h-12 text-sm font-bold bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl shadow-sm transition-all whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
              onClick={() => setIsAddToBudgetOpen(true)}
              // Disabled when there are no project budgets to pick from,
              // OR when the talent isn't linked to a registered user
              // (no `user.id` to send to the budget endpoint).
              disabled={budgetLists.length === 0 || !userData?.user?.id}
              title={
                !userData?.user?.id
                  ? "This talent isn't linked to a registered user yet"
                  : budgetLists.length === 0
                    ? "No budget lists for this project yet"
                    : undefined
              }
            >
              Budget List
            </Button>
            <Button
              variant="outline"
              className="flex-1 h-12 text-sm font-bold border-zinc-300 text-zinc-900 hover:bg-zinc-50 rounded-xl shadow-sm transition-all whitespace-nowrap"
              onClick={() => {
                if (selectedMovie?.project_type?.id) setIsContactOpen(true);
                else toast.error("Complete the project setup");
              }}
            >
              Contact/Send Offer
            </Button>
            <Button
              variant="outline"
              className="flex-1 h-12 text-sm font-bold border-zinc-300 text-zinc-900 hover:bg-zinc-50 rounded-xl shadow-sm transition-all whitespace-nowrap"
              onClick={handleAddToCartDirect}
              disabled={isAddingToCart}
            >
              {isAddingToCart ? "Adding..." : "Add to cart"}
            </Button>
            <Button
              variant="outline"
              className="flex-1 h-12 text-sm font-bold border-zinc-300 text-zinc-900 hover:bg-zinc-50 rounded-xl shadow-sm transition-all whitespace-nowrap"
              onClick={() => setSelectedTalent(null)}
            >
              Close
            </Button>
          </div>
        </div>
      </div>

        {OfferLetter && (
          <OfferLetter
            isContactOpen={isContactOpen}
            setIsContactOpen={setIsContactOpen}
            selectedTalent={userData}
          />
        )}

        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          userData={userData}
          bookingType={selectedBookingType}
          rateData={selectedRateData}
        />

        {/* Bill-rate picker that opens when the user clicks "Budget List".
            Ported from the now-removed `CastCrewProfileOverlay.Rates` tab,
            but inline as a Dialog so the canonical TalentProfile UX stays
            consistent with the rest of its action buttons. */}
        <Dialog open={isAddToBudgetOpen} onOpenChange={setIsAddToBudgetOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add to Budget List</DialogTitle>
              <DialogDescription className="text-xs text-zinc-500">
                Pick which budget list to add this talent to, then choose
                the billing rate to record against the list.
              </DialogDescription>
            </DialogHeader>

            {/* Budget-list picker. Populated from `useBudgetStore.lists`
                which the BudgetDashboard fetches on mount, so by the
                time the user gets here the project's lists are loaded. */}
            <div className="mt-2 flex flex-col gap-2">
              <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wide">
                Budget List
              </p>
              {budgetLists.length === 0 ? (
                <p className="text-sm text-zinc-400 px-3 py-2 rounded-lg border border-dashed border-zinc-200">
                  No budget lists for this project yet. Create one first.
                </p>
              ) : (
                <Select
                  value={selectedBudgetListId}
                  onValueChange={setSelectedBudgetListId}
                >
                  <SelectTrigger className="w-full h-11">
                    <SelectValue placeholder="Select a budget list" />
                  </SelectTrigger>
                  <SelectContent>
                    {budgetLists.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        {l.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <p className="mt-4 text-[11px] font-semibold text-zinc-500 uppercase tracking-wide">
              Billing Rate
            </p>
            {(userData?.payment_details?.bill_rates ?? []).length === 0 ? (
              <p className="text-sm text-zinc-400 text-center py-8">
                No billing rates configured for this talent
              </p>
            ) : (
              <div className="flex flex-col gap-2 mt-1 max-h-80 overflow-y-auto">
                {(userData?.payment_details?.bill_rates ?? []).map((rate: any) => {
                  const id = String(rate.id);
                  const fallbackId = String(
                    userData?.payment_details?.bill_rates?.[0]?.id ?? "",
                  );
                  const isPicked =
                    (selectedBudgetRateId || fallbackId) === id;
                  const priceLabel = rate.daily_rate
                    ? `₹${Number(rate.daily_rate).toLocaleString("en-IN")} / day`
                    : rate.monthly_rate
                      ? `₹${Number(rate.monthly_rate).toLocaleString("en-IN")} / month`
                      : rate.total_project_fee
                        ? `₹${Number(rate.total_project_fee).toLocaleString("en-IN")} / project`
                        : "-";
                  return (
                    <button
                      key={rate.id}
                      type="button"
                      onClick={() => setSelectedBudgetRateId(id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition cursor-pointer ${
                        isPicked
                          ? "border-blue-500 bg-blue-50"
                          : "border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-700 capitalize">
                          {(rate.billing_type ?? "").replace(/_/g, " ")}
                        </span>
                        <span className="text-sm font-bold text-zinc-900">
                          {priceLabel}
                        </span>
                      </div>
                      {rate.duration_days != null && (
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {rate.duration_days} days
                        </p>
                      )}
                      {rate.daily_allowance != null && (
                        <p className="text-xs text-zinc-400">
                          + ₹{Number(rate.daily_allowance).toLocaleString("en-IN")} daily allowance
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex gap-3 mt-4">
              <Button
                variant="outline"
                onClick={() => setIsAddToBudgetOpen(false)}
                disabled={isAddingToBudget}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmAddToBudget}
                disabled={
                  isAddingToBudget ||
                  !userData?.payment_details?.bill_rates?.length ||
                  !selectedBudgetListId
                }
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {isAddingToBudget ? "Adding..." : "Add to Budget"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
    </div>
  );
}

