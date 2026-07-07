"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/client";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MapPin, Paperclip, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AUDITION_FORMAT_CHOICES,
  CHARACTER_TYPE_CHOICES,
  DIALOGUE_AMOUNT_CHOICES,
} from "../CreateAudition/CreateAudition";
import { handleForm } from "@/hooks/audition";
import { Separator } from "@/components/ui/separator";
import { useAuditionStore } from "@/store/useAuditionStore";
import toast from "react-hot-toast";

interface SendOfferPayload {
  receiver: string;
  role_category: string;
  project_type: string;
  payment_basis: string;

  category: string;
  title: string;
  subject: string;
  description: string;
  message: string;

  character_arc: string;
  main_char_relation: string;
  character_type: string;
  dialogue_amount: string;
  has_character_info: boolean;

  has_audition_data: boolean;
  audition_format: string;
  submission_deadline: string; // YYYY-MM-DD
  audition_script: string;

  total_amount: string; // keep as string for FormData
  address: string;
  city: string;
  state: string;
  pincode: string;
  map_location: string;

  shoot_date_from: string;
  shoot_date_to: string;
  responded_by: string;
}

export default function OfferLetter({
  selectedTalent,
  isContactOpen,
  setIsContactOpen,
}: any) {
  const [contactForm, setContactForm] = useState<SendOfferPayload>({
    receiver: "",
    role_category: "",
    project_type: "",
    payment_basis: "",

    category: "cast",
    title: "",
    subject: "",
    description: "",
    message: "",

    character_arc: "",
    main_char_relation: "",
    character_type: "realistic",
    dialogue_amount: "heavy",
    has_character_info: true,

    has_audition_data: true,
    audition_format: "in_person",
    submission_deadline: "",
    audition_script: "",

    total_amount: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    map_location: "",

    shoot_date_from: "",
    shoot_date_to: "",
    responded_by: "",
  });
  const [characterTypes, setCharacterTypes] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [paymentOptions, setPaymentOptions] = useState<any[]>([]);
  const [cityList, setCityList] = useState<any[]>([]);
  const [stateList, setStateList] = useState<any[]>([]);

  const handleContactChange = <K extends keyof SendOfferPayload>(
    key: K,
    value: SendOfferPayload[K],
  ) => {
    setContactForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  useEffect(() => {
    const fetchAllPaymentCategories = async () => {
      try {
        const res: any = await api.get(
          `/audition-projects/payment-master/?category=payment_basis`,
        );

        setPaymentOptions(res.results);
        console.log("PAYMENT OPTIONS", res.results);
      } catch (err) {
        console.error("Failed to load payment master categories", err);
      }
    };

    fetchAllPaymentCategories();
  }, []);

  useEffect(() => {
    const fetchCharacterTypes = async () => {
      const response = (await api.get(
        "/audition-projects/role-category/?paginate=False",
      )) as any;
      setCharacterTypes(response.results);
    };
    fetchCharacterTypes();
  }, []);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res: any = await api.get("/subdepartment");
        const departmentsData = Array.isArray(res) ? res : res?.results || [];

        const map = new Map<string, string>();
        departmentsData.forEach((item: any) => {
          if (!map.has(item.id)) {
            map.set(item.id, item.name || item.id);
          }
        });

        const list: { id: string; name: string }[] = Array.from(
          map.entries(),
        ).map(([id, name]) => ({
          id,
          name,
        }));

        setDepartments(list);
      } catch (err) {
        console.error("Failed to load departments", err);
      }
    };

    fetchDepartments();
  }, []);

  useEffect(() => {
    async function fetchData() {
      const data1: any = await api.get("/hoarding/states/?paginate=false");
      const data2: any = await api.get("/hoarding/city-list/");
      // Normalize to an array regardless of the response shape (raw array,
      // { results: [] }, { data: [] }, or an axios response) so `.map` is safe.
      const toArray = (r: any): any[] => {
        const v = r?.results ?? r?.data ?? r;
        return Array.isArray(v) ? v : [];
      };
      setStateList(toArray(data1));
      setCityList(toArray(data2));
    }
    fetchData();
  }, []);

  const { selectedMovie } = useAuditionStore();

  async function sendOffer() {
    const id = selectedTalent?.user?.id || selectedTalent?.id;
    const res = await handleForm(contactForm, id, selectedMovie);
    if (res.status_code === 200) toast.success(res.message);
    else toast.error(res.message);
    setIsContactOpen((pre: boolean) => !pre);
  }

  return (
    <Dialog open={isContactOpen} onOpenChange={setIsContactOpen}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="relative pb-0">
          <DialogTitle>
            Contact{" "}
            {(selectedTalent?.user?.full_name || selectedTalent?.screen_name) && (
              <span className="text-blue-400 uppercase">
                - {selectedTalent?.user?.full_name || selectedTalent?.screen_name}
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            Send a formal offer or inquiry. Copies will be sent to their agent
            if applicable.
          </DialogDescription>
          {/* <div className="absolute bottom-0 left-0 right-0 h-px bg-zinc-200"></div> */}
        </DialogHeader>
        <Separator />
        <div className="grid grid-cols-2 gap-4 py-4">
          {/* Category */}
          <div className="col-span-2 sm:col-span-1 grid gap-2">
            <Label
              htmlFor="category"
              className="text-sm font-medium text-zinc-900"
            >
              Category
            </Label>
            <Select
              value={contactForm.category}
              onValueChange={(val) => handleContactChange("category", val)}
            >
              <SelectTrigger id="category" className="h-10">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cast">Cast</SelectItem>
                <SelectItem value="crew">Crew</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {contactForm.category === "cast" ? (
            <>
              {/* Role Category (Cast) */}
              <div className="col-span-2 sm:col-span-1 grid gap-2">
                <Label
                  htmlFor="roleCategory"
                  className="text-sm font-medium text-zinc-900"
                >
                  Role Category <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={contactForm.role_category}
                  onValueChange={(v) => {
                    // setSelectedParentId(v);
                    const parent = characterTypes.find((r: any) => r.id === v);
                    handleContactChange(
                      "role_category",
                      parent?.children?.length ? "" : v,
                    );
                  }}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select role category" />
                  </SelectTrigger>
                  <SelectContent>
                    {characterTypes?.map((cat: any) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Role Name (Cast) */}
              <div className="col-span-2 grid gap-2">
                <Label
                  htmlFor="roleName"
                  className="text-sm font-medium text-zinc-900"
                >
                  Role Name
                </Label>
                <Input
                  id="roleName"
                  placeholder="e.g. Character Name"
                  value={contactForm.title}
                  onChange={(e) => handleContactChange("title", e.target.value)}
                  className="h-10"
                />
              </div>

              {/* In Depth Role Info (Cast) */}
              {/* Role (Character) Description */}
              <div className="col-span-2 grid gap-2">
                <Label
                  htmlFor="roleDescription"
                  className="text-sm font-medium text-zinc-900"
                >
                  Role (Character) Description{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="roleDescription"
                  placeholder="Detailed character breakdown: Who are they? What's their story? What's their role in the plot? Include personality traits, background, motivations..."
                  className="min-h-[100px]"
                  value={(contactForm as any).description || ""}
                  onChange={(e) =>
                    handleContactChange("description", e.target.value)
                  }
                />
                <p className="text-xs text-zinc-500">
                  Be specific and detailed to attract the right talent
                </p>
              </div>

              <div className="col-span-2">
                <div className="border border-zinc-200 rounded-lg bg-white overflow-hidden">
                  <Accordion type="single" collapsible>
                    <AccordionItem value="indepth-info" className="border-0">
                      <AccordionTrigger className="px-4 py-3 hover:no-underline border-b border-zinc-200">
                        <div className="flex items-center gap-3 text-left">
                          <div className="text-[#007FFF]">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                              <polyline points="14 2 14 8 20 8" />
                            </svg>
                          </div>
                          <div>
                            <div className="font-semibold text-sm text-zinc-900">
                              In-depth Role (Character) Info
                            </div>
                            <div className="text-xs text-zinc-500 font-normal">
                              Optional details about character arc,
                              relationships, and type
                            </div>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 pt-4">
                        <div className="grid grid-cols-2 gap-4">
                          {/* Character Arc */}
                          <div className="col-span-2 grid gap-2">
                            <Label
                              htmlFor="characterArc"
                              className="text-sm font-medium text-zinc-900"
                            >
                              Character Arc / Journey
                            </Label>
                            <Textarea
                              id="characterArc"
                              placeholder="How does this character change throughout the story? What transformation do they undergo?"
                              className="min-h-[80px]"
                              value={(contactForm as any).character_arc || ""}
                              onChange={(e) =>
                                handleContactChange(
                                  "character_arc",
                                  e.target.value,
                                )
                              }
                            />
                          </div>

                          {/* Scenes / Episodes */}
                          {/* <div className="col-span-2 sm:col-span-1 grid gap-2">
                            <Label
                              htmlFor="scenesEpisodes"
                              className="text-sm font-medium text-zinc-900"
                            >
                              Scenes / Episodes
                            </Label>
                            <Input
                              id="scenesEpisodes"
                              placeholder="e.g., 5 scenes, All episodes"
                              className="h-10"
                              value={(contactForm as any).scenesEpisodes || ""}
                              onChange={(e) =>
                                handleContactChange(
                                  "scenesEpisodes",
                                  e.target.value,
                                )
                              }
                            />
                          </div> */}

                          {/* Relationship */}
                          <div className="col-span-2 sm:col-span-1 grid gap-2">
                            <Label
                              htmlFor="relationship"
                              className="text-sm font-medium text-zinc-900"
                            >
                              Relationship to Main Character
                            </Label>
                            <Input
                              id="relationship"
                              placeholder="e.g., Best friend, Mentor"
                              className="h-10"
                              value={
                                (contactForm as any).main_char_relation || ""
                              }
                              onChange={(e) =>
                                handleContactChange(
                                  "main_char_relation",
                                  e.target.value,
                                )
                              }
                            />
                          </div>

                          {/* Character Type */}
                          <div className="col-span-2 sm:col-span-1 grid gap-2">
                            <Label
                              htmlFor="characterType"
                              className="text-sm font-medium text-zinc-900"
                            >
                              Character Type
                            </Label>
                            <Select
                              value={contactForm.character_type}
                              onValueChange={(v) =>
                                handleContactChange("character_type", v)
                              }
                            >
                              <SelectTrigger
                                id="characterType"
                                className="mt-2"
                              >
                                <SelectValue placeholder="Select character type" />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(CHARACTER_TYPE_CHOICES).map(
                                  ([key, label]) => (
                                    <SelectItem key={key} value={key}>
                                      {label}
                                    </SelectItem>
                                  ),
                                )}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Dialogue Amount */}
                          <div className="col-span-2 sm:col-span-1 grid gap-2">
                            <Label
                              htmlFor="dialogueAmount"
                              className="text-sm font-medium text-zinc-900"
                            >
                              Dialogue Amount
                            </Label>
                            <Select
                              value={contactForm.dialogue_amount}
                              onValueChange={(v) =>
                                handleContactChange("dialogue_amount", v)
                              }
                            >
                              <SelectTrigger id="dialogueType" className="mt-2">
                                <SelectValue placeholder="Select dialogue type" />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(DIALOGUE_AMOUNT_CHOICES).map(
                                  ([key, label]) => (
                                    <SelectItem key={key} value={key}>
                                      {label}
                                    </SelectItem>
                                  ),
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Department (Crew) */}
              <div className="col-span-2 grid gap-2">
                <Label
                  htmlFor="crewDepartment"
                  className="text-sm font-medium text-zinc-900"
                >
                  Department <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={contactForm.role_category}
                  onValueChange={(val) =>
                    handleContactChange("role_category", val)
                  }
                >
                  <SelectTrigger id="crewDepartment" className="h-10">
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments?.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Position/Title (Crew) */}
              <div className="col-span-2 grid gap-2">
                <Label
                  htmlFor="positionTitle"
                  className="text-sm font-medium text-zinc-900"
                >
                  Position / Job Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="roleName"
                  placeholder="e.g. Character Name"
                  value={contactForm.title}
                  onChange={(e) => handleContactChange("title", e.target.value)}
                  className="h-10"
                />
              </div>

              {/* Job Description (Crew) */}
              <div className="col-span-2 grid gap-2">
                <div className="flex justify-between items-center">
                  <Label
                    htmlFor="jobDescription"
                    className="text-sm font-medium text-zinc-900"
                  >
                    Job Description & Responsibilities{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <span className="text-xs text-orange-600 font-medium">
                    {((contactForm as any).jobDescription || "").length} / 800
                  </span>
                </div>
                <Textarea
                  id="jobDescription"
                  placeholder="Detailed description of the role, day-to-day responsibilities, what they'll be working on, deliverables..."
                  className="min-h-[100px]"
                  value={(contactForm as any).description || ""}
                  onChange={(e) => {
                    if (e.target.value.length <= 800) {
                      handleContactChange("description", e.target.value);
                    }
                  }}
                />
                <p className="text-xs text-zinc-500">
                  Under 300 characters attracts better applications
                </p>
              </div>
            </>
          )}

          {/* Production Type & Payment - Single Row */}
          <div className="col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Production Type */}
            {/* <div className="grid gap-2">
              <Label
                htmlFor="productionType"
                className="text-sm font-medium text-zinc-900"
              >
                Production Type
              </Label>
              <Select
                value={contactForm.productionType}
                onValueChange={(val) =>
                  handleContactChange("productionType", val)
                }
              >
                <SelectTrigger id="productionType" className="h-10">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="feature_film">Feature Film</SelectItem>
                  <SelectItem value="short_film">Short Film</SelectItem>
                  <SelectItem value="tv_series">TV Series</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                  <SelectItem value="music_video">Music Video</SelectItem>
                  <SelectItem value="documentary">Documentary</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                </SelectContent>
              </Select>
            </div> */}

            {/* Payment Basis */}
            <div className="grid gap-2">
              <Label
                htmlFor="paymentBasis"
                className="text-sm font-medium text-zinc-900"
              >
                Payment Basis
              </Label>
              <Select
                value={contactForm.payment_basis}
                onValueChange={(v) => handleContactChange("payment_basis", v)}
              >
                <SelectTrigger className="bg-slate-50">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {paymentOptions?.length > 0 &&
                    paymentOptions.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Total Amount */}
            <div className="grid gap-2">
              <Label
                htmlFor="paymentAmount"
                className="text-sm font-medium text-zinc-900"
              >
                Total Amount
              </Label>
              <Input
                id="paymentAmount"
                placeholder="e.g., ₹5,000"
                value={(contactForm as any).total_amount || ""}
                onChange={(e) =>
                  handleContactChange("total_amount", e.target.value)
                }
                className="h-10"
              />
            </div>
          </div>

          {/* Location Section */}
          <div className="col-span-2 grid gap-4 p-4 bg-white border border-zinc-200 rounded-lg">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-200">
              <MapPin className="w-4 h-4 text-[#007FFF]" />
              <h3 className="text-sm font-semibold text-zinc-900">
                Location Details
              </h3>
            </div>

            {/* Address */}
            <div className="grid gap-2">
              <Label
                htmlFor="address"
                className="text-sm font-medium text-zinc-900"
              >
                Address
              </Label>
              <Input
                id="address"
                placeholder="Enter full address"
                className="h-10"
                value={(contactForm as any).address}
                onChange={(e) => handleContactChange("address", e.target.value)}
              />
            </div>

            {/* City, Pin Code, State */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="grid gap-2">
                <Label
                  htmlFor="city"
                  className="text-sm font-medium text-zinc-900"
                >
                  City
                </Label>
                <Select
                  value={contactForm.city}
                  // disabled={!formData.auditionState}
                  onValueChange={(value) => handleContactChange("city", value)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue
                      placeholder={
                        contactForm.city ? "Select city" : "Select state first"
                      }
                    />
                  </SelectTrigger>

                  <SelectContent>
                    {cityList?.map((city) => (
                      <SelectItem key={city.name} value={city.name}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label
                  htmlFor="pinCode"
                  className="text-sm font-medium text-zinc-900"
                >
                  Pin Code
                </Label>
                <Input
                  id="pinCode"
                  placeholder="e.g., 400001"
                  className="h-10"
                  value={(contactForm as any).pincode}
                  onChange={(e) =>
                    handleContactChange("pincode", e.target.value)
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label
                  htmlFor="state"
                  className="text-sm font-medium text-zinc-900"
                >
                  State
                </Label>
                <Select
                  value={contactForm.state}
                  onValueChange={(value) => {
                    handleContactChange("state", value);
                  }}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>

                  <SelectContent>
                    {stateList?.map((state) => (
                      <SelectItem key={state.name} value={state.name}>
                        {state.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Google Map Link */}
            <div className="grid gap-2">
              <Label
                htmlFor="googleMapLink"
                className="text-sm font-medium text-zinc-900"
              >
                Google Map Location Link
              </Label>
              <Input
                id="googleMapLink"
                placeholder="Paste Google Maps link here"
                className="h-10"
                value={contactForm.map_location}
                onChange={(e) =>
                  handleContactChange("map_location", e.target.value)
                }
              />
            </div>
          </div>

          {/* Audition Data (Optional) */}
          <div className="col-span-2">
            <div className="border border-zinc-200 rounded-lg bg-white overflow-hidden">
              <Accordion type="single" collapsible>
                <AccordionItem value="audition-data" className="border-0">
                  <AccordionTrigger className="px-4 py-3 hover:no-underline border-b border-zinc-200">
                    <div className="flex items-center gap-3 text-left">
                      <div className="text-[#007FFF]">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                          <line x1="10" y1="9" x2="8" y2="9" />
                        </svg>
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-zinc-900">
                          Audition Data
                        </div>
                        <div className="text-xs text-zinc-500 font-normal">
                          Optional: Request specific audition materials
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2 sm:col-span-1 grid gap-2">
                        <Label
                          htmlFor="auditionType"
                          className="text-sm font-medium text-zinc-900"
                        >
                          Audition Type
                        </Label>
                        <Select
                          value={contactForm.audition_format || undefined}
                          onValueChange={(v) =>
                            handleContactChange("audition_format", v)
                          }
                        >
                          <SelectTrigger id="auditionFormat" className="mt-2">
                            <SelectValue
                              placeholder={"Select audition format"}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(AUDITION_FORMAT_CHOICES).map(
                              ([key, label]) => (
                                <SelectItem key={key} value={key}>
                                  {label}
                                </SelectItem>
                              ),
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="col-span-2 sm:col-span-1 grid gap-2">
                        <Label
                          htmlFor="auditionDeadline"
                          className="text-sm font-medium text-zinc-900"
                        >
                          Submission Deadline
                        </Label>
                        <Input
                          id="auditionDeadline"
                          type="date"
                          className="h-10"
                          value={(contactForm as any).submission_deadline || ""}
                          onChange={(e) =>
                            handleContactChange(
                              "submission_deadline",
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      <div className="col-span-2 grid gap-2">
                        {/* <div className="flex justify-between items-center">
                          <Label
                            htmlFor="auditionScript"
                            className="text-sm font-medium text-zinc-900"
                          >
                            Audition Script / Sides / Instructions
                          </Label>
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor="file-upload"
                              className="cursor-pointer flex items-center gap-1.5 text-xs font-medium text-[#007FFF] hover:text-[#0066cc] bg-blue-50 px-2.5 py-1.5 rounded-md border border-blue-100 transition-colors"
                            >
                              <Paperclip className="w-3.5 h-3.5" />
                              {(contactForm as any).auditionFileName
                                ? "Change File"
                                : "Attach PDF/Doc"}
                            </Label>
                            <Input
                              id="file-upload"
                              type="file"
                              className="hidden"
                              accept=".pdf,.doc,.docx"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleContactChange(
                                    "auditionFileName",
                                    file.name,
                                  );
                                  toast.success(`Attached: ${file.name}`);
                                }
                              }}
                            />
                          </div>
                        </div> */}

                        {/* {(contactForm as any).auditionFileName && (
                          <div className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-md px-3 py-2 mb-1">
                            <div className="flex items-center gap-2 overflow-hidden">
                              <div className="bg-white p-1 rounded-md border border-blue-100">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="text-[#007FFF]"
                                >
                                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                                  <polyline points="14 2 14 8 20 8" />
                                </svg>
                              </div>
                              <span className="text-sm font-medium text-blue-900 truncate max-w-[200px]">
                                {(contactForm as any).auditionFileName}
                              </span>
                            </div>
                            <button
                              onClick={() =>
                                handleContactChange("auditionFileName", "")
                              }
                              className="text-blue-500 hover:text-blue-700 p-1 hover:bg-blue-100 rounded-full transition-colors"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                              </svg>
                            </button>
                          </div>
                        )} */}

                        <Label
                          htmlFor="auditionScript"
                          className="text-sm font-medium text-zinc-900"
                        >
                          Audition Script / Sides / Instructions
                        </Label>
                        <Textarea
                          id="auditionScript"
                          placeholder="Paste script, scenes, or specific instructions for the audition..."
                          className="min-h-[100px]"
                          value={(contactForm as any).audition_script || ""}
                          onChange={(e) =>
                            handleContactChange(
                              "audition_script",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* Shoot Dates and Respond By - Single Row */}
          <div className="col-span-3 grid grid-cols-3 sm:grid-cols-3 gap-4">
            {/* Shoot Dates */}
            <div className="grid gap-2 p-4 col-span-3">
              {/* Main Heading */}
              <Label className="text-sm font-medium text-zinc-900">
                Shoot Dates
              </Label>

              {/* Date Inputs Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* From */}
                <div className="grid gap-1.5">
                  <Label
                    htmlFor="shootDateFrom"
                    className="text-xs text-zinc-600 font-normal"
                  >
                    From
                  </Label>
                  <Input
                    id="shootDateFrom"
                    type="date"
                    value={contactForm.shoot_date_from}
                    onChange={(e) =>
                      handleContactChange("shoot_date_from", e.target.value)
                    }
                    className="h-10"
                  />
                </div>

                {/* To */}
                <div className="grid gap-1.5">
                  <Label
                    htmlFor="shootDateTo"
                    className="text-xs text-zinc-600 font-normal"
                  >
                    To
                  </Label>
                  <Input
                    id="shootDateTo"
                    type="date"
                    value={contactForm.shoot_date_to}
                    onChange={(e) =>
                      handleContactChange("shoot_date_to", e.target.value)
                    }
                    className="h-10"
                  />
                </div>

                {/* Respond By */}
                <div className="grid gap-1.5">
                  <Label
                    htmlFor="respondBy"
                    className="text-xs text-zinc-600 font-normal"
                  >
                    Respond By
                  </Label>
                  <Input
                    id="respondBy"
                    type="date"
                    value={contactForm.responded_by}
                    onChange={(e) =>
                      handleContactChange("responded_by", e.target.value)
                    }
                    className="h-10"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Subject */}
          <div className="col-span-2 grid gap-2">
            <Label
              htmlFor="subject"
              className="text-sm font-medium text-zinc-900"
            >
              Subject
            </Label>
            <Input
              id="subject"
              placeholder="e.g. Casting Inquiry: [Project Name]"
              value={contactForm.subject}
              onChange={(e) => handleContactChange("subject", e.target.value)}
              className="h-10"
            />
          </div>

          {/* Message */}
          <div className="col-span-2 grid gap-2">
            <Label
              htmlFor="message"
              className="text-sm font-medium text-zinc-900"
            >
              Message
            </Label>
            <Textarea
              id="message"
              placeholder="Additional details about the project..."
              className="min-h-[120px]"
              value={contactForm.message}
              onChange={(e) => handleContactChange("message", e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="sm:justify-between sticky bottom-0 bg-background pt-4 border-t">
          <Button variant="ghost" onClick={() => setIsContactOpen(false)}>
            Cancel
          </Button>
          <Button onClick={sendOffer}>
            <Send className="w-4 h-4 mr-2" />
            Send Offer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

