"use client";

import React, { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import { Badge } from "../ui/badge";
import {
  Award,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Share2,
  Smile,
  Star,
  UserCog,
  X,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { api } from "@/shared/lib/api/client";
import {
  useGetTalentByUserIdQuery,
  useGetTalentsQuery,
} from "../../api/talentDatabaseApi";
import { toast } from "sonner";
import { Input } from "../ui/input";
import OfferLeeter from "./OfferLeeter";
import { Card, CardContent } from "../ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { cn } from "../ui/utils";
import {
  ABOUT_FIELDS,
  EXPERIENCE_FIELDS,
  getLanguages,
  LANGUAGE_LEVEL_MAP,
  PHYSICAL_FIELDS,
} from "./constants";

interface TalentProps {
  selectedTalent: any;
  setSelectedTalent: any;
}

export default function TalentProfile({
  selectedTalent,
  setSelectedTalent,
}: TalentProps) {
  const [userData, setUserData] = useState<any>(null);

  const [isContactOpen, setIsContactOpen] = useState(false);

  const { data, isLoading, isFetching } = useGetTalentByUserIdQuery(
    { user: selectedTalent.id },
    { skip: !selectedTalent?.id },
  );

  useEffect(() => {
    setUserData(data);
  }, [data]);

  const billing_details = userData?.billing_details;

  console.log("userData", userData);

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [addToCart, setAddToCart] = useState<any>("daily");
  const [isInCart, seIsInCart] = useState<any>(null);
  const [rating, setRating] = useState<number>(0);

  return (
    <Sheet
      open={!!userData}
      onOpenChange={(open) => {
        if (!open) setSelectedTalent(null);
      }}
    >
      <SheetContent
        side="right"
        className="w-[90vw] sm:max-w-3xl flex flex-col p-0 h-full bg-white"
      >
        <Dialog open={isLightboxOpen} onOpenChange={setIsLightboxOpen}>
          <DialogContent className="max-w-full w-full p-0 bg-black/95 border-none text-white overflow-hidden">
            <DialogHeader className="sr-only">
              <DialogTitle>Photo View</DialogTitle>
              <DialogDescription>
                Viewing photo {currentPhotoIndex + 1} of{" "}
                {userData?.gallery.length}
              </DialogDescription>
            </DialogHeader>

            <div className="relative w-full h-[80vh] flex items-center justify-center">
              {/* <button
                onClick={() => setIsLightboxOpen(false)}
                className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button> */}

              {userData?.gallery.length > 0 ||
                (userData?.image && (
                  <div className="relative w-full h-full flex items-center justify-center">
                    {userData?.gallery.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          userData?.gallery.length > 0 &&
                            setCurrentPhotoIndex((prev) =>
                              prev === 0
                                ? userData?.gallery.length - 1
                                : prev - 1,
                            );
                        }}
                        className="absolute left-4 z-40 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                      >
                        <ChevronLeft className="w-8 h-8" />
                      </button>
                    )}

                    <img
                      src={
                        userData?.gallery[currentPhotoIndex] || userData?.image
                      }
                      alt={`Gallery photo ${currentPhotoIndex + 1}`}
                      className="max-w-full max-h-full object-contain select-none"
                    />

                    {userData?.gallery.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentPhotoIndex((prev) =>
                            prev === userData?.gallery.length - 1
                              ? 0
                              : prev + 1,
                          );
                        }}
                        className="absolute right-4 z-40 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                      >
                        <ChevronRight className="w-8 h-8" />
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </DialogContent>
        </Dialog>

        <SheetHeader className="sr-only">
          <SheetTitle>{userData?.user.full_name} - Talent Profile</SheetTitle>
          <SheetDescription>
            View complete profile information including experience, skills, and
            availability
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="p-0 pb-20">
            {/* Photo Gallery Section */}
            <div id="photo-gallery" className="px-8 pt-6 pb-4 bg-white">
              <div className="flex gap-2">
                {/* Large Featured Photo */}
                <div
                  className="w-64 h-80 flex-shrink-0 overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF] transition-colors"
                  onClick={() => {
                    setCurrentPhotoIndex(0);
                    setIsLightboxOpen(true);
                  }}
                >
                  <img
                    src={
                      userData?.image ||
                      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop"
                    }
                    className="w-full h-full object-cover"
                    alt={userData?.user.full_name || "Talent"}
                  />
                </div>

                {/* Photo Gallery Grid */}
                <div className="flex-1 space-y-2">
                  {/* Portrait / Full Body Shots */}
                  <div className="grid grid-cols-4 gap-2">
                    {userData?.gallery.map((img: any, i: any) => (
                      <div
                        key={`portrait-${i}`}
                        className="aspect-[3/4] overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF] transition-colors"
                        onClick={() => {
                          setCurrentPhotoIndex(i);
                          setIsLightboxOpen(true);
                        }}
                      >
                        <img
                          src={img}
                          className="w-full h-full object-cover"
                          alt="Portrait"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Landscape Shots */}
                  <div className="grid grid-cols-2 gap-2">
                    {userData?.gallery.map((img: any, i: any) => (
                      <div
                        key={`landscape-${i}`}
                        className="aspect-[16/10] overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF] transition-colors"
                        onClick={() => {
                          setCurrentPhotoIndex(i + 4);
                          setIsLightboxOpen(true);
                        }}
                      >
                        <img
                          src={img}
                          className="w-full h-full object-cover"
                          alt="Landscape"
                        />
                      </div>
                    ))}
                  </div>

                  {userData?.gallery.length > 3 && (
                    <button className="text-sm text-[#5B8DEF] hover:underline text-left font-medium">
                      View All Photos
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Header Section */}
            <div className="px-8 pb-6 bg-white border-b border-zinc-200">
              <div className="flex items-start justify-between gap-6">
                {/* Left: Name and Info */}
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-zinc-900 mb-1">
                    {userData?.name}
                  </h2>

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
                    <span className="text-zinc-400">·</span>
                    <div className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      {/* <span className="font-semibold">{userData?.rating}</span> */}
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-3 mb-3 text-sm text-zinc-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-zinc-500" />
                      <span>{userData?.location}</span>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center gap-2 text-zinc-700">
                      <UserCog className="w-4 h-4 text-zinc-500" />
                      <span className="font-medium">Gender:</span>
                      <span>{userData?.user?.gender}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Social Media & Action Buttons */}
                <div className="flex flex-col gap-4 min-w-[180px]">
                  {/* Social Media Section */}
                  <div className="flex items-center gap-3">
                    <button className="w-8 h-8 rounded-full bg-zinc-600 flex items-center justify-center hover:bg-zinc-700 transition-colors">
                      <Share2 className="w-3.5 h-3.5 text-white" />
                      <a href={userData?.youtube_channel}></a>
                    </button>
                    <div className="flex items-center gap-3 border-l-2 border-zinc-300 pl-3">
                      <button className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center hover:opacity-90 transition-opacity">
                        <X className="w-3.5 h-3.5 text-white fill-white" />
                        <a href={userData?.facebook_page}></a>
                      </button>
                      <button className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center hover:opacity-90 transition-opacity">
                        <X className="w-3.5 h-3.5 text-white" />
                        <a href={userData?.instagram}></a>
                      </button>
                      <button className="w-8 h-8 rounded-full bg-[#FF0000] flex items-center justify-center hover:opacity-90 transition-opacity">
                        <X className="w-3.5 h-3.5 text-white fill-white" />
                        <a href={userData?.linkedin_page}></a>
                      </button>
                      <button className="w-8 h-8 rounded-full bg-[#1DA1F2] flex items-center justify-center hover:opacity-90 transition-opacity">
                        <X className="w-3.5 h-3.5 text-white fill-white" />
                        <a href={userData?.website}></a>
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      className="w-full border-[#5B8DEF] text-[#5B8DEF] hover:bg-[#5B8DEF] hover:text-white font-semibold"
                    >
                      Add to List
                    </Button>
                    <Button
                      className="w-full bg-[#5B8DEF] hover:bg-[#4A7BD8] text-white font-semibold"
                      onClick={() =>
                        // contactedIds.includes(userData?.id ?? -1)
                        //   ? openChat()
                        //   : setIsContactOpen(true)
                        {
                          return;
                        }
                      }
                    >
                      {/* {contactedIds.includes(userData?.id ?? -1) */}
                      {/* ? "Open Chat" */}
                      {/* :  */}
                      Send Msg
                      {/* } */}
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
                            {`${userData?.name} is a versatile and dedicated ${userData?.department} professional based in ${userData?.location}. With over ${userData?.experience} of industry experience, they have honed their craft in various challenging roles. Known for a strong work ethic, adaptability, and a collaborative spirit.`}
                          </p>

                          {/* Physical / Personal Attributes */}
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-8 pt-2 border-t border-slate-100">
                            {ABOUT_FIELDS.map((field) => {
                              if (field.showIf && !field.showIf(userData))
                                return null;

                              const value = field.get(userData);

                              // Skip empty fields
                              if (
                                !value ||
                                (Array.isArray(value) && value.length === 0)
                              ) {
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
                                <div
                                  key={field.key}
                                  className="p-4 bg-slate-50/30"
                                >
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
                              onClick={() =>
                                window.open(userData.website, "_blank")
                              }
                            >
                              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                                <ExternalLink className="w-4 h-4 text-slate-600" />
                              </div>
                              <div className="text-left">
                                <div className="text-sm font-medium text-slate-900">
                                  Portfolio Website
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  View Work
                                </div>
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
                          <div className="p-5 border-b border-zinc-100">
                            <h4 className="text-xs uppercase font-bold text-zinc-400 tracking-wider mb-3">
                              Union Affiliations
                            </h4>

                            <div className="space-y-2 mb-4">
                              {userData?.union?.length ? (
                                userData.union.map(
                                  (u: { code: string; name: string }) => (
                                    <div
                                      key={u.code}
                                      className="flex items-center gap-2 text-sm"
                                    >
                                      <Badge
                                        variant="outline"
                                        className="bg-blue-50 border-blue-200 text-blue-700 text-xs font-semibold"
                                      >
                                        {u.code}
                                      </Badge>
                                      <span className="text-zinc-600">
                                        {u.name}
                                      </span>
                                    </div>
                                  ),
                                )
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
                                  {userData?.membershipId || "—"}
                                </div>
                              </div>

                              <div>
                                <div className="text-xs text-zinc-500 mb-1">
                                  Status
                                </div>
                                <Badge
                                  className={
                                    userData?.membershipStatus === "Active"
                                      ? "bg-green-500 text-white text-xs"
                                      : "bg-zinc-400 text-white text-xs"
                                  }
                                >
                                  {userData?.membershipStatus || "Unknown"}
                                </Badge>
                              </div>

                              <div>
                                <div className="text-xs text-zinc-500 mb-1">
                                  Category
                                </div>
                                <div className="text-sm font-semibold text-zinc-900">
                                  {userData?.membershipCategory || "—"}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Industry Affiliations */}
                          <div className="p-5 border-b border-zinc-100">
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
                          </div>
                        </div>
                      </section>
                    )}
                  </div>
                </TabsContent>

                {/* EXPERIENCE & FILMOGRAPHY TAB */}
                <TabsContent value="experience" className="m-0">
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
                                    userData.filmography.map(
                                      (film: any, i: number) => (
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
                                      ),
                                    )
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
                                    userData.theater.map(
                                      (play: any, i: number) => (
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
                                      ),
                                    )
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
                                    userData.shorts.map(
                                      (film: any, i: number) => (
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
                                      ),
                                    )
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
                                  <span className="text-sm text-zinc-600">
                                    {field.label}
                                  </span>

                                  {field.isBadge ? (
                                    <Badge className={field.badgeClass}>
                                      {value}
                                    </Badge>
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
                                <div className="text-sm text-zinc-600 mb-3">
                                  Languages
                                </div>

                                <div className="flex flex-wrap gap-2">
                                  {getLanguages(userData).map(
                                    (
                                      lang: { name: string; level: string },
                                      i: number,
                                    ) => (
                                      <div
                                        key={i}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-zinc-200 rounded-[14px]"
                                      >
                                        <span className="font-bold text-zinc-900 text-[12px]">
                                          {lang.name}
                                        </span>

                                        <span className="text-zinc-300 text-[10px]">
                                          |
                                        </span>

                                        <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                                          {LANGUAGE_LEVEL_MAP[lang.level] ||
                                            lang.level?.toUpperCase()}
                                        </span>

                                        {/* Optional remove icon (if editable) */}
                                        {/* <X className="w-2.5 h-2.5 text-zinc-400 cursor-pointer hover:text-zinc-600" /> */}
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
                                <div className="text-xs text-zinc-500">
                                  2018 - 2020
                                </div>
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
                                <div className="text-xs text-zinc-500">
                                  2015 - 2018
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Special Skills & Talents */}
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
                                <span className="ml-1 text-zinc-700">
                                  Expert
                                </span>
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
                                <span className="text-[12px] text-zinc-900">
                                  Hip-Hop
                                </span>
                                <div className="flex items-center gap-0.5">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                                </div>
                              </div>
                              <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                                <span className="text-[12px] text-zinc-900">
                                  Ballet
                                </span>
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
                                <span className="text-[12px] text-zinc-900">
                                  Piano
                                </span>
                                <div className="flex items-center gap-0.5">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                </div>
                              </div>
                              <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                                <span className="text-[12px] text-zinc-900">
                                  Guitar
                                </span>
                                <div className="flex items-center gap-0.5">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                                </div>
                              </div>
                              <div className="inline-flex items-center gap-2 px-3 py-2 border border-zinc-200 rounded-[14px] bg-white">
                                <span className="text-[12px] text-zinc-900">
                                  Flute
                                </span>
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
                    </section>
                  </div>
                </TabsContent>

                {/* BUSINESS TAB */}
                <TabsContent value="business" className="m-0">
                  <div className="space-y-10">
                    {/* Work Preferences & Compensation */}
                    <section id="compensation">
                      <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
                        Compensation
                      </h3>
                      {/* Manager & Agency */}
                      <div className="p-5">
                        <h4 className="text-xs uppercase font-bold text-zinc-400 tracking-wider mb-3">
                          Manager & Agency
                        </h4>

                        <div className="space-y-3">
                          <div>
                            <div className="text-sm font-semibold text-zinc-900">
                              {userData?.manager?.name || "—"}
                            </div>
                            <div className="text-xs text-zinc-500 mt-0.5">
                              {userData?.manager?.role || "Agent / Manager"}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600">
                            {userData?.manager?.phone && (
                              <div className="flex items-center gap-1.5">
                                <Phone className="w-3 h-3 text-zinc-400" />
                                <a href={`tel:${userData.manager.phone}`}>
                                  {userData.manager.phone}
                                </a>
                              </div>
                            )}

                            {userData?.manager?.email && (
                              <div className="flex items-center gap-1.5">
                                <Mail className="w-3 h-3 text-zinc-400" />
                                <a href={`mailto:${userData.manager.email}`}>
                                  {userData.manager.email}
                                </a>
                              </div>
                            )}
                          </div>

                          {(userData?.manager?.agency ||
                            userData?.manager?.location) && (
                            <div className="flex items-center gap-1.5 text-xs">
                              <Briefcase className="w-3 h-3 text-zinc-400" />
                              <span className="text-zinc-900 font-medium">
                                {userData?.manager?.agency}
                              </span>
                              {userData?.manager?.location && (
                                <span className="text-zinc-500">
                                  • {userData.manager.location}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                        {/* Per Day */}
                        <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold text-slate-900">
                              Daily Hire
                            </span>
                            {userData?.billing_details?.rates?.daily
                              ?.negotiable && (
                              <Badge
                                variant="outline"
                                className="bg-green-50 text-green-700 border-green-200 text-[9px] px-2 py-0.5"
                              >
                                Negotiable
                              </Badge>
                            )}
                          </div>

                          <div className="bg-slate-50 rounded-lg p-3 mb-3">
                            <div className="text-3xl font-bold text-slate-900">
                              ₹
                              {(
                                (userData?.billing_details?.rates?.daily
                                  ?.rate || 0) +
                                (userData?.billing_details?.rates?.daily
                                  ?.allowance || 0)
                              ).toLocaleString("en-IN")}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              per day
                            </div>
                          </div>

                          <div className="text-xs text-slate-600 mb-3">
                            Rate ₹
                            {(
                              userData?.billing_details?.rates?.daily?.rate || 0
                            ).toLocaleString("en-IN")}{" "}
                            + Allowance ₹
                            {(
                              userData?.billing_details?.rates?.daily
                                ?.allowance || 0
                            ).toLocaleString("en-IN")}{" "}
                            <span className="text-slate-500">(may vary)</span>
                          </div>

                          <Button
                            onClick={() => addToCart("daily")}
                            disabled={isInCart === "daily"}
                            className="w-full"
                            size="sm"
                            variant={
                              isInCart === "daily" ? "secondary" : "default"
                            }
                          >
                            {isInCart === "daily" ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                                Added to Cart
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 mr-1.5" />
                                Add to Cart
                              </>
                            )}
                          </Button>
                        </div>

                        {/* Per Month */}
                        <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold text-slate-900">
                              Monthly Package
                            </span>
                            {userData?.billing_details?.rates?.monthly
                              ?.negotiable && (
                              <Badge
                                variant="outline"
                                className="bg-green-50 text-green-700 border-green-200 text-[9px] px-2 py-0.5"
                              >
                                Negotiable
                              </Badge>
                            )}
                          </div>

                          <div className="bg-slate-50 rounded-lg p-3 mb-3">
                            <div className="text-3xl font-bold text-slate-900">
                              ₹
                              {(
                                userData?.billing_details?.rates?.monthly
                                  ?.total || 0
                              ).toLocaleString("en-IN")}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              for{" "}
                              {userData?.billing_details?.rates?.monthly
                                ?.days || 30}{" "}
                              days (₹
                              {Math.round(
                                (userData?.billing_details?.rates?.monthly
                                  ?.total || 0) /
                                  (userData?.billing_details?.rates?.monthly
                                    ?.days || 30),
                              ).toLocaleString("en-IN")}
                              /day)
                            </div>
                          </div>

                          <div className="text-xs text-slate-600 mb-3">
                            Allowance ₹
                            {(
                              userData?.billing_details?.rates?.monthly
                                ?.allowance_per_day || 0
                            ).toLocaleString("en-IN")}
                            /day{" "}
                            <span className="text-slate-500">
                              (may be included or extra)
                            </span>
                          </div>

                          <Button
                            onClick={() => addToCart("monthly")}
                            disabled={isInCart === "monthly"}
                            className="w-full"
                            size="sm"
                            variant={
                              isInCart === "monthly" ? "secondary" : "default"
                            }
                          >
                            {isInCart === "monthly" ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                                Added to Cart
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 mr-1.5" />
                                Add to Cart
                              </>
                            )}
                          </Button>
                        </div>

                        {/* Per Project */}
                        <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold text-slate-900">
                              Complete Project
                            </span>
                            {userData?.billing_details?.rates?.project
                              ?.negotiable && (
                              <Badge
                                variant="outline"
                                className="bg-green-50 text-green-700 border-green-200 text-[9px] px-2 py-0.5"
                              >
                                Negotiable
                              </Badge>
                            )}
                          </div>

                          <div className="bg-slate-50 rounded-lg p-3 mb-3">
                            <div className="text-3xl font-bold text-slate-900">
                              ₹
                              {(
                                userData?.billing_details?.rates?.project
                                  ?.total || 0
                              ).toLocaleString("en-IN")}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              for{" "}
                              {userData?.billing_details?.rates?.project
                                ?.days || 45}{" "}
                              days (₹
                              {Math.round(
                                (userData?.billing_details?.rates?.project
                                  ?.total || 0) /
                                  (userData?.billing_details?.rates?.project
                                    ?.days || 45),
                              ).toLocaleString("en-IN")}
                              /day)
                            </div>
                          </div>

                          <div className="text-xs text-slate-600 mb-3">
                            Allowance ₹
                            {(
                              userData?.billing_details?.rates?.project
                                ?.allowance_per_day || 0
                            ).toLocaleString("en-IN")}
                            /day{" "}
                            <span className="text-slate-500">
                              (may be included or extra)
                            </span>
                          </div>

                          <Button
                            onClick={() => addToCart("project")}
                            disabled={isInCart === "project"}
                            className="w-full"
                            size="sm"
                            variant={
                              isInCart === "project" ? "secondary" : "default"
                            }
                          >
                            {isInCart === "project" ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                                Added to Cart
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 mr-1.5" />
                                Add to Cart
                              </>
                            )}
                          </Button>
                        </div>
                      </div>

                      {/* Internship Note */}
                      {userData?.billing_details?.internship_available && (
                        <div className="bg-white border border-slate-200 rounded-lg p-4 relative overflow-hidden">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500"></div>
                          <div className="relative ml-3">
                            <div className="absolute -right-4 -top-2 opacity-5">
                              <Briefcase className="w-24 h-24 text-amber-600" />
                            </div>
                            <div className="relative z-10">
                              <div className="text-sm font-semibold text-slate-900 mb-1">
                                Internship Opportunity
                              </div>
                              <div className="text-xs text-slate-600 leading-relaxed">
                                Available for unpaid internships or student
                                projects if production covers logistics (Travel,
                                Food & Accommodation).
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </section>

                    {/* Entourage & Logistics */}
                    <section id="entourage">
                      <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
                        Entourage & Logistics
                      </h3>

                      <Card className="border-slate-200 shadow-sm mt-3">
                        <div className="grid md:grid-cols-2 divide-x divide-slate-200">
                          {/* Personal Staff */}
                          <div className="p-4">
                            <h4 className="text-xs font-semibold text-slate-600 mb-2.5">
                              Personal Staff
                            </h4>

                            <div className="flex flex-wrap gap-1.5">
                              {userData?.personal_staff?.length ? (
                                userData.personal_staff.map(
                                  (staff: string, i: number) => (
                                    <Badge
                                      key={i}
                                      variant="outline"
                                      className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50 px-2 py-0.5 text-xs"
                                    >
                                      {staff}
                                    </Badge>
                                  ),
                                )
                              ) : (
                                <span className="text-xs text-slate-400">
                                  No staff specified
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Facilities & Logistics */}
                          <div className="p-4">
                            <h4 className="text-xs font-semibold text-slate-600 mb-2.5">
                              Facilities & Logistics
                            </h4>

                            <div className="flex flex-wrap gap-1.5">
                              {userData?.facilities_logistics?.length ? (
                                userData.facilities_logistics.map(
                                  (item: string, i: number) => (
                                    <Badge
                                      key={i}
                                      variant="outline"
                                      className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50 px-2 py-0.5 text-xs"
                                    >
                                      {item}
                                    </Badge>
                                  ),
                                )
                              ) : (
                                <span className="text-xs text-slate-400">
                                  No facilities listed
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </section>

                    {/* Payment Receiving Details */}
                    <section id="payment">
                      <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
                        Payment Details
                      </h3>

                      <Card className="border-slate-200 shadow-sm mt-3">
                        <CardContent className="p-0">
                          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x border-slate-100">
                            {/* Bank Info */}
                            <div className="p-5 space-y-4">
                              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                                Bank Account Details
                              </h4>

                              <div className="space-y-3">
                                <div className="flex justify-between">
                                  <span className="text-sm text-slate-500">
                                    Account Name
                                  </span>
                                  <span className="text-sm font-medium">
                                    {userData?.user?.full_name || "—"}
                                  </span>
                                </div>

                                <div className="flex justify-between">
                                  <span className="text-sm text-slate-500">
                                    Bank Name
                                  </span>
                                  <span className="text-sm font-medium">
                                    {userData?.billing_details?.bank_name ||
                                      "—"}
                                  </span>
                                </div>

                                <div className="flex justify-between">
                                  <span className="text-sm text-slate-500">
                                    Account No.
                                  </span>
                                  <span className="text-sm font-mono bg-slate-100 px-2 py-0.5 rounded">
                                    {userData?.billing_details?.account_number
                                      ? `**** ${userData.billing_details.account_number.slice(-4)}`
                                      : "—"}
                                  </span>
                                </div>

                                <div className="flex justify-between">
                                  <span className="text-sm text-slate-500">
                                    IFSC Code
                                  </span>
                                  <span className="text-sm">
                                    {userData?.billing_details?.ifsc_code ||
                                      "—"}
                                  </span>
                                </div>
                              </div>

                              <div className="pt-4 mt-2 border-t border-dashed">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-slate-500">
                                    GST Billing
                                  </span>

                                  {userData?.billing_details?.gst_available ? (
                                    <Badge
                                      variant="outline"
                                      className="border-green-200 bg-green-50 text-green-700"
                                    >
                                      Available
                                    </Badge>
                                  ) : (
                                    <Badge
                                      variant="outline"
                                      className="border-red-200 bg-red-50 text-red-700"
                                    >
                                      Not Available
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Digital Payment */}
                            <div className="pt-5 px-5 flex flex-col justify-between">
                              <div className="space-y-4">
                                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                                  Digital Payment
                                </h4>

                                {/* UPI */}
                                <div>
                                  <span className="text-xs text-slate-500 block mb-1 font-bold">
                                    UPI ID
                                  </span>

                                  <div className="flex items-center gap-2">
                                    <code className="bg-slate-100 px-2 py-1.5 rounded text-xs font-mono flex-1 border">
                                      {userData?.billing_details?.upi_id ||
                                        `${userData?.user?.email?.split("@")[0]}@okhdfcbank`}
                                    </code>

                                    <Button
                                      size="icon"
                                      variant="outline"
                                      className="h-9 w-9"
                                      onClick={() => {
                                        const upiId =
                                          userData?.billing_details?.upi_id ||
                                          `${userData?.user?.email?.split("@")[0]}@okhdfcbank`;

                                        navigator.clipboard.writeText(upiId);
                                        toast.success(
                                          "UPI ID copied to clipboard!",
                                        );
                                      }}
                                    >
                                      <Copy className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>

                                {/* Payment Gateways */}
                                <div>
                                  <span className="text-xs text-slate-500 block mb-1 text-[12px] font-bold">
                                    Payment Gateway
                                  </span>

                                  <div className="flex gap-2">
                                    {userData?.billing_details?.gateways?.includes(
                                      "razorpay",
                                    ) && (
                                      <button
                                        onClick={() =>
                                          window.open(
                                            "/payment-gateway-settings",
                                            "_blank",
                                          )
                                        }
                                        className="hover:opacity-80 transition-opacity"
                                      >
                                        <Badge
                                          variant="secondary"
                                          className="inline-flex items-center gap-1.5"
                                        >
                                          Razorpay
                                          <ExternalLink className="w-3 h-3" />
                                        </Badge>
                                      </button>
                                    )}

                                    {userData?.billing_details?.gateways?.includes(
                                      "stripe",
                                    ) && (
                                      <button
                                        onClick={() =>
                                          window.open(
                                            "/payment-gateway-settings",
                                            "_blank",
                                          )
                                        }
                                        className="hover:opacity-80 transition-opacity"
                                      >
                                        <Badge
                                          variant="secondary"
                                          className="inline-flex items-center gap-1.5"
                                        >
                                          Stripe
                                          <ExternalLink className="w-3 h-3" />
                                        </Badge>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* QR */}
                              <div className="mt-4 pt-4 border-t border-dashed flex items-center gap-4">
                                <div className="w-16 h-16 bg-white border border-slate-200 rounded flex items-center justify-center p-2">
                                  {/* <QRCode
                                    value={`upi://pay?pa=${
                                      userData?.billing_details?.upi_id ||
                                      `${userData?.user?.email?.split("@")[0]}@okhdfcbank`
                                    }&pn=${encodeURIComponent(userData?.user?.full_name || "")}`}
                                    size={48}
                                    level="L"
                                  /> */}
                                </div>

                                <div className="text-xs text-slate-500">
                                  Scan QR Code for
                                  <br />
                                  Instant Payment
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </section>
                  </div>
                </TabsContent>

                {/* REVIEW TAB */}
                <TabsContent value="review" className="m-0">
                  <div className="space-y-10">
                    <section className="flex flex-col items-center justify-center py-20 text-center">
                      <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mb-5 ring-1 ring-zinc-100 shadow-sm">
                        <MessageSquare className="w-8 h-8 text-zinc-400" />
                      </div>

                      <h3 className="text-xl font-bold text-zinc-900 mb-2">
                        No reviews yet
                      </h3>

                      <p className="text-zinc-500 max-w-[320px] mx-auto mb-8 text-sm leading-relaxed">
                        Be the first to share your professional experience
                        working with {userData?.name || "this talent"}.
                      </p>

                      {/* Write Review Modal */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <button className="bg-[#007FFF] hover:bg-[#0066CC] text-white h-11 px-8 rounded-md font-semibold text-sm transition-all shadow-sm hover:shadow-md flex items-center gap-2 active:scale-95">
                            Write a Review
                          </button>
                        </DialogTrigger>

                        <DialogContent className="max-w-lg w-full bg-white border border-zinc-200 rounded-xl p-6 shadow-lg shadow-zinc-200/50 ring-1 ring-black/5">
                          <DialogHeader className="mb-4">
                            <DialogTitle className="font-bold text-zinc-900">
                              New Review
                            </DialogTitle>
                          </DialogHeader>

                          {/* ⭐ Rating */}
                          <div className="flex items-center justify-between mb-6">
                            <p className="text-xs text-zinc-500">
                              Share your honest feedback
                            </p>

                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((i) => {
                                const isActive = i <= rating;
                                return (
                                  <Star
                                    key={i}
                                    onClick={() => setRating(i)}
                                    className={cn(
                                      "w-5 h-5 cursor-pointer transition-colors",
                                      isActive
                                        ? "text-amber-400 fill-amber-400"
                                        : "text-zinc-200 hover:text-amber-400 hover:fill-amber-400",
                                    )}
                                  />
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-4 text-left">
                            <div className="space-y-1.5">
                              <Label
                                htmlFor="project-name"
                                className="text-xs font-semibold text-zinc-700"
                              >
                                Project Name
                              </Label>
                              <Input
                                id="project-name"
                                placeholder="e.g. Fall Winter Campaign"
                                className="h-9 bg-zinc-50/50 border-zinc-200"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-zinc-700">
                                  Project Type
                                </Label>
                                <Select>
                                  <SelectTrigger className="h-9 bg-zinc-50/50 border-zinc-200 text-xs">
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="feature">
                                      Feature Film
                                    </SelectItem>
                                    <SelectItem value="web-series">
                                      Web Series
                                    </SelectItem>
                                    <SelectItem value="tvc">
                                      TV Commercial
                                    </SelectItem>
                                    <SelectItem value="music-video">
                                      Music Video
                                    </SelectItem>
                                    <SelectItem value="short-film">
                                      Short Film
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-zinc-700">
                                  Verification
                                </Label>
                                <div className="flex items-center h-9 px-3 rounded-md border border-zinc-200 bg-zinc-50/50">
                                  <input
                                    type="checkbox"
                                    id="verified-booking"
                                    defaultChecked
                                    className="accent-[#007FFF] w-4 h-4 rounded border-zinc-300"
                                  />
                                  <label
                                    htmlFor="verified-booking"
                                    className="ml-2 text-xs text-zinc-700 font-medium cursor-pointer"
                                  >
                                    Verified Booking
                                  </label>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <Label
                                htmlFor="review-text"
                                className="text-xs font-semibold text-zinc-700"
                              >
                                Experience Details
                              </Label>
                              <Textarea
                                id="review-text"
                                placeholder="How was their punctuality, professionalism, and performance?"
                                className="min-h-[100px] bg-zinc-50/50 border-zinc-200 resize-none text-sm"
                              />
                            </div>

                            <div className="pt-2">
                              <Button
                                className="w-full bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold shadow-sm h-10"
                                onClick={() =>
                                  toast.success(
                                    "Review submitted for moderation",
                                  )
                                }
                              >
                                Submit Review
                              </Button>

                              <p className="text-[10px] text-zinc-400 text-center mt-3">
                                Reviews are moderated to ensure community
                                guidelines.
                              </p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </section>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="flex gap-3 p-3 border-t border-zinc-200 bg-white shrink-0 z-20 overflow-x-auto">
          <Button
            className="flex-1 h-10 text-base font-semibold bg-[#007FFF] hover:bg-[#0066CC] text-white min-w-[140px] text-[14px]"
            onClick={() => {
              toast.success(`${userData?.name} added to Budget list`);
            }}
          >
            Budget List
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-10 text-base font-semibold border-zinc-300 hover:bg-zinc-50 whitespace-nowrap text-[14px]"
            onClick={() => setIsContactOpen(true)}
          >
            Contact/Send Offer
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-10 text-base font-semibold border-zinc-300 hover:bg-zinc-50 whitespace-nowrap text-[14px]"
            onClick={() => {
              toast.success(`${userData?.name} added to cart`);
            }}
          >
            Add to cart
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-10 text-base font-semibold border-zinc-300 hover:bg-zinc-50 text-[14px]"
            onClick={() => setSelectedTalent(null)}
          >
            Close
          </Button>
        </div>

        {OfferLeeter && (
          <OfferLeeter
            isContactOpen={isContactOpen}
            setIsContactOpen={setIsContactOpen}
            selectedTalent={userData}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
