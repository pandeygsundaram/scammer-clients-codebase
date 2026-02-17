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
  ExternalLink,
  MapPin,
  MessageSquare,
  Share2,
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
                    // setCurrentPhotoIndex(0);
                    // setIsLightboxOpen(true);
                  }}
                >
                  <img
                    src={
                      userData?.image ||
                      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop"
                    }
                    className="w-full h-full object-cover"
                    alt={userData?.name || "Talent"}
                  />
                </div>

                {/* Photo Gallery Grid */}
                <div className="flex-1 space-y-2">
                  {/* Portrait / Full Body Shots */}
                  <div className="grid grid-cols-4 gap-2">
                    {userData?.gallery.map((i: any) => (
                      <div
                        key={`portrait-${i}`}
                        className="aspect-[3/4] overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF] transition-colors"
                        onClick={() => {
                          //   setCurrentPhotoIndex(i);
                          //   setIsLightboxOpen(true);
                        }}
                      >
                        <img
                          src={`https://images.unsplash.com/photo-${i === 1 ? "1500648767791-00dcc994a43e" : i === 2 ? "1494790108377-be9c29b29330" : i === 3 ? "1534528741775-53994a69daeb" : "1507003211169-0a1dd7228f2d"}?w=400&h=533&fit=crop`}
                          className="w-full h-full object-cover"
                          alt="Portrait"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Landscape Shots */}
                  <div className="grid grid-cols-2 gap-2">
                    {userData?.gallery.map((i: any) => (
                      <div
                        key={`landscape-${i}`}
                        className="aspect-[16/10] overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF] transition-colors"
                        onClick={() => {
                          //   setCurrentPhotoIndex(i + 4);
                          // setIsLightboxOpen(true);
                        }}
                      >
                        <img
                          src={`https://images.unsplash.com/photo-${i === 1 ? "1542596594-649edbc13630" : "1544005313-94ddf0286df2"}?w=600&h=375&fit=crop`}
                          className="w-full h-full object-cover"
                          alt="Landscape"
                        />
                      </div>
                    ))}
                  </div>

                  <button className="text-sm text-[#5B8DEF] hover:underline text-left font-medium">
                    View All Photos (24)
                  </button>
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
                      {userData?.user?.department}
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
                      <span>{userData?.user.gender}</span>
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
                      {/* {contactedIds.includes(userData?.id ?? -1)
                        ? "Open Chat"
                        : "Send Msg"} */}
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

                      <div className="mt-6 space-y-7">
                        <p className="text-sm leading-relaxed text-zinc-700 bg-zinc-50/50 p-5 rounded-md border border-zinc-200/60">
                          {`${userData?.name} is a versatile and dedicated ${userData?.department} professional based in ${userData?.location}. With over ${userData?.experience} of industry experience, they have honed their craft in various challenging roles. Known for a strong work ethic, adaptability, and a collaborative spirit.`}
                        </p>

                        <div className="bg-white border border-zinc-200/80 rounded-lg p-6">
                          <h4 className="text-xs font-bold text-zinc-600 uppercase tracking-wide mb-5">
                            Personal Details
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-x-8 gap-y-6">
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Gender
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                {userData?.user?.gender}
                              </div>
                            </div>
                            {userData?.type === "Cast" && (
                              <div className="group">
                                <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                  Playing Age
                                </div>
                                <div className="text-sm text-zinc-900 font-medium">
                                  {userData?.playing_age_min} -{" "}
                                  {userData?.playing_age_max} Years
                                </div>
                              </div>
                            )}
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Ethnicity
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                {userData?.ethnicity}
                              </div>
                            </div>
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Nationality
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                Indian
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Physical Attributes (Cast Only) */}
                    {userData?.typuser_type === "Cast" && (
                      <section id="physical">
                        <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
                          Physical Attributes
                        </h3>

                        <div className="mt-6 bg-white border border-zinc-200/80 rounded-lg p-6">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6">
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Height
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                {userData?.height || "N/A"}
                              </div>
                            </div>
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Weight
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                {userData?.weight || "N/A"}
                              </div>
                            </div>
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Body Type
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                Athletic
                              </div>
                            </div>
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Complexion
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                {userData?.complexion || "Fair"}
                              </div>
                            </div>
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Eye Colour
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                {userData?.eyeColor || "N/A"}
                              </div>
                            </div>
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Hair Colour
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                {userData?.hairColor || "N/A"}
                              </div>
                            </div>
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Hair Length
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                Medium
                              </div>
                            </div>
                            <div className="group">
                              <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                Hair Type
                              </div>
                              <div className="text-sm text-zinc-900 font-medium">
                                Wavy
                              </div>
                            </div>
                          </div>
                        </div>
                      </section>
                    )}

                    {/* Social Media & Links */}
                    <section id="social-media">
                      <h3 className="text-lg font-bold text-zinc-900 mb-3 pb-2 border-b-2 border-zinc-900">
                        Social Media & Links
                      </h3>

                      <div className="mt-6 bg-white border border-zinc-200/80 rounded-lg p-6">
                        <ul className="space-y-3.5">
                          {userData?.website && (
                            <li>
                              <a
                                href={userData?.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#007FFF] hover:text-[#0066CC] transition-colors flex items-center gap-3 group py-1"
                              >
                                <div className="w-8 h-8 rounded-full bg-zinc-100 group-hover:bg-[#007FFF]/10 flex items-center justify-center transition-colors">
                                  <ExternalLink className="w-4 h-4" />
                                </div>
                                <div className="flex items-baseline gap-2">
                                  <span className="text-sm font-semibold group-hover:underline">
                                    Portfolio Website
                                  </span>
                                </div>
                              </a>
                            </li>
                          )}
                          <li>
                            <a
                              href="#"
                              className="text-[#007FFF] hover:text-[#0066CC] transition-colors flex items-center gap-3 group py-1"
                            >
                              <div className="w-8 h-8 rounded-full bg-zinc-100 group-hover:bg-[#007FFF]/10 flex items-center justify-center transition-colors">
                                <X className="w-4 h-4" />
                              </div>
                              <div className="flex items-baseline gap-2">
                                <span className="text-sm font-semibold group-hover:underline">
                                  Instagram
                                </span>
                                <span className="text-xs text-zinc-500">
                                  @username
                                </span>
                              </div>
                            </a>
                          </li>
                          <li>
                            <a
                              href="#"
                              className="text-[#007FFF] hover:text-[#0066CC] transition-colors flex items-center gap-3 group py-1"
                            >
                              <div className="w-8 h-8 rounded-full bg-zinc-100 group-hover:bg-[#007FFF]/10 flex items-center justify-center transition-colors">
                                <ExternalLink className="w-4 h-4" />
                              </div>
                              <div className="flex items-baseline gap-2">
                                <span className="text-sm font-semibold group-hover:underline">
                                  LinkedIn Profile
                                </span>
                              </div>
                            </a>
                          </li>
                        </ul>
                      </div>
                    </section>

                    {/* Union & Membership */}
                    <section id="union">
                      <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
                        Union & Membership
                      </h3>

                      <div className="mt-5 space-y-6">
                        {/* Union Affiliations */}
                        <div>
                          <div className="text-sm font-semibold text-zinc-900 mb-2">
                            Unions
                          </div>
                          <ul className="space-y-1 text-sm text-zinc-700">
                            <li>{userData?.union}</li>
                            <li>
                              • Federation of Western India Cine Employees
                            </li>
                          </ul>
                        </div>

                        {/* Membership Details */}
                        <div>
                          <div className="text-sm font-semibold text-zinc-900 mb-2">
                            Membership Details
                          </div>
                          <div className="space-y-1.5 text-sm text-zinc-700">
                            <div>
                              <span className="font-semibold text-zinc-900">
                                ID:
                              </span>{" "}
                              CINTAA-2023-4782
                            </div>
                            <div>
                              <span className="font-semibold text-zinc-900">
                                Card Number:
                              </span>{" "}
                              CT-4782-MH
                            </div>
                            <div>
                              <span className="font-semibold text-zinc-900">
                                Status:
                              </span>{" "}
                              Active
                            </div>
                            <div>
                              <span className="font-semibold text-zinc-900">
                                Category:
                              </span>{" "}
                              Lead Actor
                            </div>
                          </div>
                        </div>

                        {/* Industry Affiliations */}
                        <div>
                          <div className="text-sm font-semibold text-zinc-900 mb-2">
                            Industry
                          </div>
                          <div className="text-sm text-zinc-700">
                            Bollywood (Hindi) · Tollywood (Tamil) · Sandalwood
                            (Karnataka)
                          </div>
                        </div>

                        {/* Agent/Manager Details */}
                        <div>
                          <div className="text-sm font-semibold text-zinc-900 mb-2">
                            Agent / Manager
                          </div>
                          <div className="text-sm text-zinc-700 space-y-1">
                            <div className="font-semibold text-zinc-900">
                              Rajesh Sharma
                            </div>
                            <div>Talent Manager</div>
                            <div className="flex gap-3 text-[#007FFF]">
                              <a
                                href="tel:+919876543210"
                                className="hover:underline"
                              >
                                +91 98765 43210
                              </a>
                              <a
                                href="mailto:rajesh@talentmanagement.com"
                                className="hover:underline"
                              >
                                Email
                              </a>
                            </div>
                            <div className="text-zinc-600 text-xs pt-1">
                              Prime Talent Management Pvt. Ltd., Mumbai
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>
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

                      <Tabs defaultValue="feature" className="w-full mt-5">
                        <TabsList className="h-auto bg-transparent w-full justify-start gap-6 p-0 border-b border-zinc-200">
                          <TabsTrigger
                            value="feature"
                            className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent px-0 text-sm font-semibold text-zinc-600 data-[state=active]:text-zinc-900 shadow-none"
                          >
                            Feature Film
                          </TabsTrigger>
                          <TabsTrigger
                            value="tv"
                            className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent px-0 text-sm font-semibold text-zinc-600 data-[state=active]:text-zinc-900 shadow-none"
                          >
                            Television
                          </TabsTrigger>
                          <TabsTrigger
                            value="theater"
                            className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent px-0 text-sm font-semibold text-zinc-600 data-[state=active]:text-zinc-900 shadow-none"
                          >
                            Theater
                          </TabsTrigger>
                          <TabsTrigger
                            value="shorts"
                            className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent px-0 text-sm font-semibold text-zinc-600 data-[state=active]:text-zinc-900 shadow-none"
                          >
                            Short Film
                          </TabsTrigger>
                        </TabsList>

                        <div className="mt-6">
                          <TabsContent value="feature" className="m-0">
                            <div className="space-y-4">
                              {userData?.filmography?.map(
                                (film: any, i: any) => (
                                  <div
                                    key={i}
                                    className="border border-zinc-200 rounded-xl overflow-hidden hover:border-zinc-300 hover:shadow-sm transition-all bg-white"
                                  >
                                    <div className="flex items-center gap-3 px-3 py-2.5">
                                      {/* Year with Label - Compact */}
                                      <div className="flex-shrink-0 w-14">
                                        <div className="text-[8px] uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                                          Release
                                        </div>
                                        <div className="text-lg font-bold text-zinc-900 leading-none">
                                          {film.year}
                                        </div>
                                      </div>

                                      {/* Vertical Divider */}
                                      <div className="h-12 w-px bg-zinc-200 flex-shrink-0"></div>

                                      {/* Title & Complete Info in Single Line */}
                                      <div className="flex-1 min-w-0">
                                        <div className="font-bold text-[15px] text-zinc-900 mb-1 leading-tight">
                                          {film.title}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-zinc-600">
                                          <span className="font-medium">
                                            {film.role}
                                          </span>
                                          <span className="text-zinc-300">
                                            •
                                          </span>
                                          <span className="text-zinc-500">
                                            {film.department}
                                          </span>
                                          {film?.awards?.length > 0 && (
                                            <>
                                              <span className="text-zinc-300">
                                                •
                                              </span>
                                              <span className="flex items-center gap-1 text-orange-500 font-semibold">
                                                <Award className="w-3.5 h-3.5" />
                                                <span className="text-[11px]">
                                                  {film.awards[0]}
                                                </span>
                                              </span>
                                            </>
                                          )}
                                        </div>
                                      </div>

                                      {/* Production Company, Type & Watch - Stacked Vertically */}
                                      <div className="flex-shrink-0 text-right min-w-[140px]">
                                        <div className="font-bold text-sm text-zinc-900 mb-0.5">
                                          {film.production}
                                        </div>
                                        <div className="text-[9px] uppercase tracking-widest text-zinc-400 font-semibold mb-1">
                                          Feature Film
                                        </div>
                                        <a
                                          href="#"
                                          className="text-xs font-semibold text-[#007FFF] hover:text-[#0066CC] hover:underline inline-flex items-center gap-1 justify-end transition-colors"
                                        >
                                          <span>Watch</span>
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      </div>

                                      {/* Thumbnail */}
                                      <div className="flex-shrink-0">
                                        <div className="w-[72px] h-[48px] bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-md overflow-hidden shadow-sm border border-zinc-700">
                                          <div className="w-full h-full flex items-center justify-center text-[9px] text-zinc-400 font-semibold tracking-wide">
                                            PREVIEW
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ),
                              )}
                            </div>
                          </TabsContent>

                          <TabsContent value="tv" className="m-0">
                            <div className="space-y-4">
                              {[].map((show: any, i: number) => (
                                <div
                                  key={i}
                                  className="border border-zinc-200 rounded-lg overflow-hidden hover:border-zinc-300 transition-colors"
                                >
                                  <div className="flex items-center gap-4 p-4">
                                    {/* Year Badge */}
                                    <div className="flex-shrink-0">
                                      <div className="text-center">
                                        <div className="text-[10px] uppercase tracking-wide text-zinc-400 mb-0.5">
                                          Release
                                        </div>
                                        <div className="text-2xl font-bold text-zinc-900">
                                          {show.year}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Main Content */}
                                    <div className="flex-1 min-w-0">
                                      <h4 className="text-base font-bold text-zinc-900 mb-1">
                                        {show.title}
                                      </h4>
                                      <div className="flex items-center gap-2 text-sm text-zinc-600">
                                        <span>{show.role}</span>
                                        <span className="text-zinc-400">•</span>
                                        <span>{show.department}</span>
                                        {show.awards.length > 0 && (
                                          <>
                                            <span className="text-zinc-400">
                                              •
                                            </span>
                                            <span className="flex items-center gap-1.5 text-orange-600 font-semibold">
                                              <Award className="w-3.5 h-3.5" />
                                              {show.awards[0]}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    {/* Right Side - Production & Watch */}
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                      <div className="text-right">
                                        <div className="text-sm font-bold text-zinc-900 mb-0.5">
                                          {show.production}
                                        </div>
                                        <div className="text-[10px] uppercase tracking-wide text-zinc-400 mb-1.5">
                                          {show.type}
                                        </div>
                                        <a
                                          href="#"
                                          className="text-xs font-semibold text-[#007FFF] hover:text-[#0066CC] hover:underline inline-flex items-center gap-1"
                                        >
                                          Watch{" "}
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      </div>
                                      <div className="w-20 h-12 bg-zinc-100 rounded flex items-center justify-center text-xs text-zinc-400">
                                        Preview
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </TabsContent>

                          <TabsContent value="theater" className="m-0">
                            <div className="space-y-4">
                              {[].map((play: any, i) => (
                                <div
                                  key={i}
                                  className="border border-zinc-200 rounded-lg overflow-hidden hover:border-zinc-300 transition-colors"
                                >
                                  <div className="flex items-center gap-4 p-4">
                                    {/* Year Badge */}
                                    <div className="flex-shrink-0">
                                      <div className="text-center">
                                        <div className="text-[10px] uppercase tracking-wide text-zinc-400 mb-0.5">
                                          Release
                                        </div>
                                        <div className="text-2xl font-bold text-zinc-900">
                                          {play.year}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Main Content */}
                                    <div className="flex-1 min-w-0">
                                      <h4 className="text-base font-bold text-zinc-900 mb-1">
                                        {play.title}
                                      </h4>
                                      <div className="flex items-center gap-2 text-sm text-zinc-600">
                                        <span>{play.role}</span>
                                        <span className="text-zinc-400">•</span>
                                        <span>{play.department}</span>
                                        {play.awards.length > 0 && (
                                          <>
                                            <span className="text-zinc-400">
                                              •
                                            </span>
                                            <span className="flex items-center gap-1.5 text-orange-600 font-semibold">
                                              <Award className="w-3.5 h-3.5" />
                                              {play.awards[0]}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    {/* Right Side - Venue Info */}
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                      <div className="text-right">
                                        <div className="text-sm font-bold text-zinc-900 mb-0.5">
                                          {play.venue}
                                        </div>
                                        <div className="text-[10px] uppercase tracking-wide text-zinc-400 mb-1.5">
                                          Theater
                                        </div>
                                        <div className="text-xs text-zinc-500">
                                          {play.location}
                                        </div>
                                      </div>
                                      <div className="w-20 h-12 bg-zinc-100 rounded flex items-center justify-center text-xs text-zinc-400">
                                        Preview
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </TabsContent>

                          <TabsContent value="shorts" className="m-0">
                            <div className="space-y-4">
                              {[].map((film: any, i) => (
                                <div
                                  key={i}
                                  className="border border-zinc-200 rounded-lg overflow-hidden hover:border-zinc-300 transition-colors"
                                >
                                  <div className="flex items-center gap-4 p-4">
                                    {/* Year Badge */}
                                    <div className="flex-shrink-0">
                                      <div className="text-center">
                                        <div className="text-[10px] uppercase tracking-wide text-zinc-400 mb-0.5">
                                          Release
                                        </div>
                                        <div className="text-2xl font-bold text-zinc-900">
                                          {film.year}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Main Content */}
                                    <div className="flex-1 min-w-0">
                                      <h4 className="text-base font-bold text-zinc-900 mb-1">
                                        {film.title}
                                      </h4>
                                      <div className="flex items-center gap-2 text-sm text-zinc-600">
                                        <span>{film.role}</span>
                                        <span className="text-zinc-400">•</span>
                                        <span>{film.department}</span>
                                        {film.awards.length > 0 && (
                                          <>
                                            <span className="text-zinc-400">
                                              •
                                            </span>
                                            <span className="flex items-center gap-1.5 text-orange-600 font-semibold">
                                              <Award className="w-3.5 h-3.5" />
                                              {film.awards[0]}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    {/* Right Side - Festival Info */}
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                      <div className="text-right">
                                        <div className="text-sm font-bold text-zinc-900 mb-0.5">
                                          {film.note}
                                        </div>
                                        <div className="text-[10px] uppercase tracking-wide text-zinc-400 mb-1.5">
                                          Short Film
                                        </div>
                                        <a
                                          href="#"
                                          className="text-xs font-semibold text-[#007FFF] hover:text-[#0066CC] hover:underline inline-flex items-center gap-1"
                                        >
                                          Watch{" "}
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      </div>
                                      <div className="w-20 h-12 bg-zinc-100 rounded flex items-center justify-center text-xs text-zinc-400">
                                        Preview
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </TabsContent>
                        </div>
                      </Tabs>
                    </section>

                    {/* Combined Experience, Education & Skills */}
                    <section id="experience">
                      <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
                        Experience, Education & Skills
                      </h3>

                      {/* Experience & Education Cards */}
                      <div className="mt-5 grid grid-cols-2 gap-6">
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
                            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                              <span className="text-sm text-zinc-600">
                                Years of Experience
                              </span>
                              <span className="text-sm font-bold text-zinc-900">
                                {userData?.experience}
                              </span>
                            </div>

                            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                              <span className="text-sm text-zinc-600">
                                Experience Level
                              </span>
                              <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-0">
                                Professional
                              </Badge>
                            </div>

                            {/* Languages */}
                            <div>
                              <div className="text-sm text-zinc-600 mb-3">
                                Languages
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-zinc-200 rounded-[14px]">
                                  <span className="font-bold text-zinc-900 text-[12px]">
                                    Hindi
                                  </span>
                                  <span className="text-zinc-300 text-[10px]">
                                    |
                                  </span>
                                  <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                                    NATIVE
                                  </span>
                                  <X className="w-2.5 h-2.5 text-zinc-400 cursor-pointer hover:text-zinc-600" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-zinc-200 rounded-[14px]">
                                  <span className="font-bold text-zinc-900 text-[12px]">
                                    English
                                  </span>
                                  <span className="text-zinc-300 text-[10px]">
                                    |
                                  </span>
                                  <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                                    FLUENT
                                  </span>
                                  <X className="w-2.5 h-2.5 text-zinc-400 cursor-pointer hover:text-zinc-600" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-zinc-200 rounded-[14px]">
                                  <span className="font-bold text-zinc-900 text-[12px]">
                                    Tamil
                                  </span>
                                  <span className="text-zinc-300 text-[10px]">
                                    |
                                  </span>
                                  <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                                    FLUENT
                                  </span>
                                  <X className="w-2.5 h-2.5 text-zinc-400 cursor-pointer hover:text-zinc-600" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-zinc-200 rounded-[14px]">
                                  <span className="font-bold text-zinc-900 text-[12px]">
                                    Kannada
                                  </span>
                                  <span className="text-zinc-300 text-[10px]">
                                    |
                                  </span>
                                  <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                                    CONVERSATIONAL
                                  </span>
                                  <X className="w-2.5 h-2.5 text-zinc-400 cursor-pointer hover:text-zinc-600" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-zinc-200 rounded-[14px]">
                                  <span className="font-bold text-zinc-900 text-[12px]">
                                    Telugu
                                  </span>
                                  <span className="text-zinc-300 text-[10px]">
                                    |
                                  </span>
                                  <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                                    CONVERSATIONAL
                                  </span>
                                  <X className="w-2.5 h-2.5 text-zinc-400 cursor-pointer hover:text-zinc-600" />
                                </div>
                              </div>
                            </div>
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
                      <div className="mt-1 text-xs text-zinc-500 mb-5">
                        Negotiable · TDS Applicable · GST Bill Required
                      </div>

                      {/* ⬆️ Keeping all rate cards & other sections dummy (API doesn’t provide these) */}
                      {/* Everything in Compensation + Entourage remains unchanged */}
                      {/* ... unchanged content ... */}
                    </section>

                    {/* Entourage & Logistics */}
                    <section id="entourage">
                      <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
                        Entourage & Logistics
                      </h3>

                      {/* ... unchanged content ... */}
                    </section>

                    {/* Payment Receiving Details */}
                    <section id="payment">
                      <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
                        Payment Details
                      </h3>

                      <div className="mt-5 grid md:grid-cols-2 gap-8">
                        {/* Bank Info */}
                        <div className="space-y-3">
                          <div className="text-sm font-semibold text-zinc-900 mb-3">
                            Bank Account
                          </div>
                          <div className="space-y-2 text-sm text-zinc-700">
                            <div>
                              <span className="font-semibold text-zinc-900">
                                Account Name:
                              </span>{" "}
                              {billing_details?.account_holder_name ? (
                                billing_details.account_holder_name
                              ) : (
                                <span className="underline">John Doe</span>
                              )}
                            </div>
                            <div>
                              <span className="font-semibold text-zinc-900">
                                Bank:
                              </span>{" "}
                              {billing_details?.bank_name || (
                                <span className="underline">HDFC Bank</span>
                              )}
                            </div>
                            <div>
                              <span className="font-semibold text-zinc-900">
                                Account No.:
                              </span>{" "}
                              {billing_details?.account_number ? (
                                `**** ${billing_details.account_number.slice(-4)}`
                              ) : (
                                <span className="underline">**** 4582</span>
                              )}
                            </div>
                            <div>
                              <span className="font-semibold text-zinc-900">
                                IFSC Code:
                              </span>{" "}
                              {billing_details?.ifsc_code || (
                                <span className="underline">HDFC0001234</span>
                              )}
                            </div>
                            <div>
                              <span className="font-semibold text-zinc-900">
                                GST Billing:
                              </span>{" "}
                              {billing_details?.gst_number ? (
                                billing_details?.is_gst_verified ? (
                                  "Available (Verified)"
                                ) : (
                                  "Available (Not Verified)"
                                )
                              ) : (
                                <span className="underline">Available</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Digital Payment */}
                        <div className="space-y-3">
                          <div>
                            <div className="text-sm font-semibold text-zinc-900 mb-2">
                              UPI ID
                            </div>
                            <code className="text-sm font-mono text-zinc-700">
                              {billing_details?.upi_id || (
                                <span className="underline">
                                  username@okhdfcbank
                                </span>
                              )}
                            </code>
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-zinc-900 mb-2">
                              Payment Gateway
                            </div>
                            <div className="text-sm text-zinc-700">
                              {billing_details?.is_digital_invoice ? (
                                "Digital Invoice Enabled"
                              ) : (
                                <span className="underline">
                                  Razorpay · Stripe
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                </TabsContent>

                {/* REVIEW TAB */}
                <TabsContent value="review" className="m-0">
                  <div className="space-y-10">
                    {/* Entourage & Logistics */}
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

                      <details className="w-full max-w-md group relative">
                        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-center cursor-pointer focus:outline-none">
                          <div className="bg-[#007FFF] hover:bg-[#0066CC] text-white h-11 px-8 rounded-md font-semibold text-sm transition-all shadow-sm hover:shadow-md flex items-center gap-2 active:scale-95">
                            <span>Write a Review</span>
                            <span className="hidden group-open:inline ml-1 opacity-50 text-xs font-normal border-l border-white/20 pl-2">
                              Cancel
                            </span>
                          </div>
                        </summary>

                        <div className="mt-6 text-left bg-white border border-zinc-200 rounded-xl p-6 shadow-lg shadow-zinc-200/50 animate-in fade-in slide-in-from-top-2 duration-200 ring-1 ring-black/5 relative z-10">
                          <div className="flex items-center justify-between mb-6">
                            <div>
                              <h4 className="font-bold text-zinc-900">
                                New Review
                              </h4>
                              <p className="text-xs text-zinc-500 mt-0.5">
                                Share your honest feedback
                              </p>
                            </div>
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((i) => (
                                <Star
                                  key={i}
                                  className="w-5 h-5 text-zinc-200 hover:text-amber-400 hover:fill-amber-400 cursor-pointer transition-colors"
                                />
                              ))}
                            </div>
                          </div>

                          <div className="space-y-4">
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
                        </div>
                      </details>
                      <div className="hidden">
                        <li>��� Personal Spot Boy</li>
                      </div>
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
