"use client";

import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Filter,
  Star,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Award,
  Calendar,
  ExternalLink,
  UserCog,
  Send,
  MessageSquare,
  CheckCircle2,
  ArrowLeft,
  MoreVertical,
  Paperclip,
  Smile,
  Users,
  Car,
  Home,
  Plane,
  Clock,
  DollarSign,
  XCircle,
  LayoutGrid,
  List,
  UserPlus,
  Database,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import TalentProfile from "./TalentProfile";
import GridCard from "./GridCard";
import ListCard from "./ListCard";
import { useGetTalentsQuery } from "@/features/audition/lib/api/queries";
import { useIntersection } from "@/hooks/audition";

type SubDepartment = {
  id: string;
  name: string;
  description: string;
};

type Department = {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  sub_departments: SubDepartment[];
};

import { TalentHeader } from "./sections/TalentHeader";
import { TalentFilters } from "./sections/TalentFilters";

export default function TalentDatabase({
  initialTalents,
  initialDepartments,
}: {
  initialTalents?: any[];
  initialDepartments?: Department[];
}) {
  const [talents, setTalents] = useState<any[]>(initialTalents || []);

  async function fetchDepartments(): Promise<Department[]> {
    const res: any = await api.get("/department");
    // Handle different API response structures (direct array, results wrapper, or data.results wrapper)
    if (Array.isArray(res)) return res;
    if (res?.data?.results) return res.data.results;
    if (res?.results) return res.results;
    return [];
  }

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [departments, setDepartments] = useState<Department[]>(initialDepartments || []);
  const [isDeptLoading, setIsDeptLoading] = useState(false);

  const [filterDepartment, setFilterDepartment] = useState<string>("all");
  const [filterSubcategory, setFilterSubcategory] = useState<string>("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (initialDepartments) return;
    let mounted = true;
    setIsDeptLoading(true);

    fetchDepartments()
      .then(
        (data) => mounted && setDepartments(data.filter((d) => d.is_active)),
      )
      .catch(console.error)
      .finally(() => mounted && setIsDeptLoading(false));

    return () => {
      mounted = false;
    };
  }, [initialDepartments]);

  useEffect(() => {
    setFilterSubcategory("");
  }, [filterDepartment]);

  // Initialize selectedTalent with enhanced persistence
  const [selectedTalent, setSelectedTalent] = useState<any>(null);

  const [showContactedOnly, setShowContactedOnly] = useState(() => {
    if (typeof window === "undefined") return false;
    const session = sessionStorage.getItem("filmcast_showContactedOnly");
    const local = localStorage.getItem("filmcast_showContactedOnly");
    return (session || local) === "true";
  });

  // Add Talent State
  const [isAddTalentOpen, setIsAddTalentOpen] = useState(false);
  const [newTalentForm, setNewTalentForm] = useState({
    name: "",
    type: "Cast",
    department: "Acting",
    location: "",
  });

  // Track contacted talents with enhanced persistence
  const [contactedIds, setContactedIds] = useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    const session = sessionStorage.getItem("filmcast_contactedIds");
    const local = localStorage.getItem("filmcast_contactedIds");
    const saved = session || local;
    return saved ? JSON.parse(saved) : [];
  });

  // Save state to both localStorage and sessionStorage for maximum persistence
  useEffect(() => {
    if (selectedTalent) {
      const id = selectedTalent.id.toString();
      localStorage.setItem("filmcast_selectedTalentId", id);
      sessionStorage.setItem("filmcast_selectedTalentId", id);
    } else {
      localStorage.removeItem("filmcast_selectedTalentId");
      sessionStorage.removeItem("filmcast_selectedTalentId");
    }
  }, [selectedTalent]);

  useEffect(() => {
    localStorage.setItem("filmcast_searchTerm", searchTerm);
    sessionStorage.setItem("filmcast_searchTerm", searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    localStorage.setItem("filmcast_filterType", filterType);
    sessionStorage.setItem("filmcast_filterType", filterType);
  }, [filterType]);

  useEffect(() => {
    localStorage.setItem("filmcast_filterDepartment", filterDepartment);
    sessionStorage.setItem("filmcast_filterDepartment", filterDepartment);
    // Reset subcategory when department changes
    setFilterSubcategory("");
  }, [filterDepartment]);

  useEffect(() => {
    localStorage.setItem("filmcast_filterSubcategory", filterSubcategory);
    sessionStorage.setItem("filmcast_filterSubcategory", filterSubcategory);
  }, [filterSubcategory]);

  useEffect(() => {
    localStorage.setItem("filmcast_viewMode", viewMode);
    sessionStorage.setItem("filmcast_viewMode", viewMode);
  }, [viewMode]);

  useEffect(() => {
    const value = showContactedOnly.toString();
    localStorage.setItem("filmcast_showContactedOnly", value);
    sessionStorage.setItem("filmcast_showContactedOnly", value);
  }, [showContactedOnly]);

  useEffect(() => {
    const value = JSON.stringify(contactedIds);
    localStorage.setItem("filmcast_contactedIds", value);
    sessionStorage.setItem("filmcast_contactedIds", value);
  }, [contactedIds]);

  // Scroll to top when switching to Talent Profile or back to list
  useEffect(() => {
    const mainContent = document.querySelector("main");
    if (mainContent) {
      mainContent.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [selectedTalent]);

  // Contact Dialog State
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    category: "Cast",
    subCategory: "",
    role: "",
    productionType: "",
    pay: "",
    location: "",
    shootDateFrom: "",
    shootDateTo: "",
    respondBy: "",
    subject: "",
    message: "",
    // New fields
    jobDescription: "",
    roleDescription: "",
    characterArc: "",
    scenesEpisodes: "",
    relationship: "",
    characterType: "",
    dialogueAmount: "",
    paymentBasis: "",
    paymentAmount: "",
    address: "",
    city: "",
    pinCode: "",
    state: "",
    googleMapLink: "",
    auditionType: "",
    auditionDeadline: "",
    auditionScript: "",
    auditionInstructions: "",
    auditionFileName: "",
  });

  // Chat State with enhanced persistence
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [messages, setMessages] = useState<
    Array<{
      id: string;
      text: string;
      sender: "me" | "them";
      time: string;
      type?: "offer" | "text";
      offerData?: {
        category: string;
        subCategory: string;
        role: string;
        subject: string;
        productionType: string;
        pay: string;
        location: string;
        shootDateFrom: string;
        shootDateTo: string;
        respondBy: string;
        jobDescription: string;
        roleDescription: string;
        message: string;
        characterArc: string;
        scenesEpisodes: string;
        relationship: string;
        characterType: string;
        dialogueAmount: string;
        paymentBasis: string;
        paymentAmount: string;
        address: string;
        city: string;
        pinCode: string;
        state: string;
        googleMapLink: string;
        auditionType: string;
        auditionDeadline: string;
        auditionScript: string;
        auditionInstructions: string;
        auditionFileName: string;
      };
    }>
  >(() => {
    if (typeof window !== "undefined") {
      const session = sessionStorage.getItem("filmcast_messages");
      const local = localStorage.getItem("filmcast_messages");
      const saved = session || local;
      if (saved) return JSON.parse(saved);
    }

    // Demo message with map link for testing
    return [
      {
        id: "demo-1",
        text: "",
        sender: "me" as const,
        time: "10:30 AM",
        type: "offer" as const,
        offerData: {
          category: "Cast",
          subCategory: "Lead Role",
          role: "Bharat",
          subject: "Aarav Kapoor",
          productionType: "feature_film",
          pay: "",
          location: "Mumbai, Maharashtra",
          shootDateFrom: "2026-02-26",
          shootDateTo: "2026-02-30",
          respondBy: "2026-01-29",
          jobDescription: "",
          roleDescription: "",
          message: "",
          characterArc: "",
          scenesEpisodes: "",
          relationship: "",
          characterType: "Stylized",
          dialogueAmount: "Moderate",
          paymentBasis: "Complete Movie / Project",
          paymentAmount: "25000",
          address:
            "Aarav Kapoor is a versatile and dedicated Acting professional based in Mumbai,",
          city: "Mumbai",
          pinCode: "560061",
          state: "Karnataka",
          googleMapLink:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3771.9876543210123!2d72.8776559!3d19.0759837!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c6306644edc1%3A0x5da4ed8f8d648c69!2sMumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1234567890123",
          auditionType: "",
          auditionDeadline: "",
          auditionScript: "",
          auditionInstructions: "",
          auditionFileName: "",
        },
      },
    ];
  });
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Save messages to both storages for persistence
  useEffect(() => {
    const value = JSON.stringify(messages);
    localStorage.setItem("filmcast_messages", value);
    sessionStorage.setItem("filmcast_messages", value);
  }, [messages]);

  // Scroll to bottom of chat when messages change
  useEffect(() => {
    if (isChatOpen && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isChatOpen]);

  // Restoration check on mount (debugging for Figma Make)
  useEffect(() => {
    const hasPersistedData =
      sessionStorage.getItem("filmcast_selectedTalentId") ||
      localStorage.getItem("filmcast_selectedTalentId") ||
      sessionStorage.getItem("filmcast_searchTerm") ||
      sessionStorage.getItem("filmcast_contactedIds");

    if (hasPersistedData) {
      console.log(
        "✅ TalentDatabase: State successfully restored from storage",
      );
    }
  }, []);

  const filteredTalents = talents; // Use API results directly since we filter via query params

  const handleAddTalent = () => {
    if (!newTalentForm.name || !newTalentForm.location) {
      toast.error("Please fill in Name and Location");
      return;
    }

    const newTalent = {
      id: Math.max(...talents.map((t) => t.id)) + 1,
      name: newTalentForm.name,
      type: newTalentForm.type as "Cast" | "Crew",
      department: newTalentForm.department,
      photo: `https://i.pravatar.cc/150?u=${Date.now()}`, // Random avatar
      rating: 0,
      experience: "0 years",
      location: newTalentForm.location,
      skills: [],
      totalApplications: 0,
      selectedCount: 0,
      // Default values for required fields
      email: "",
      phone: "",
      availability: "Available",
      unionMembership: [],
      dailyRate: "",
      languages: ["English"],
      bio: "",
      attachments: [],
    };

    setTalents([newTalent, ...talents]);
    setIsAddTalentOpen(false);
    setSelectedTalent(newTalent);
    setNewTalentForm({
      name: "",
      type: "Cast",
      department: "Acting",
      location: "",
    });
    toast.success(`${newTalent.name} added to database`);
  };

  const handleContactChange = (field: string, value: string) => {
    setContactForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleContactSubmit = () => {
    // Basic validation
    if (!contactForm.subject || !contactForm.message || !contactForm.role) {
      toast.error(
        "Please fill in the required fields (Role, Subject, Message)",
      );
      return;
    }

    // Simulate API call
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
      loading: "Sending offer...",
      success: () => {
        setIsContactOpen(false);
        if (selectedTalent) {
          if (!contactedIds.includes(selectedTalent.id)) {
            setContactedIds((prev) => [...prev, selectedTalent.id]);
          }

          const newOfferMessage = {
            id: Date.now().toString(),
            text: `Offer for ${contactForm.role}`,
            sender: "me" as const,
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            type: "offer" as const,
            offerData: {
              category: contactForm.category,
              subCategory: contactForm.subCategory,
              role: contactForm.role,
              subject: contactForm.subject,
              productionType: contactForm.productionType,
              pay: contactForm.pay,
              location: contactForm.location,
              shootDateFrom: contactForm.shootDateFrom,
              shootDateTo: contactForm.shootDateTo,
              respondBy: contactForm.respondBy,
              jobDescription: contactForm.jobDescription,
              roleDescription: contactForm.roleDescription,
              message: contactForm.message,
              characterArc: contactForm.characterArc,
              scenesEpisodes: contactForm.scenesEpisodes,
              relationship: contactForm.relationship,
              characterType: contactForm.characterType,
              dialogueAmount: contactForm.dialogueAmount,
              paymentBasis: contactForm.paymentBasis,
              paymentAmount: contactForm.paymentAmount,
              address: contactForm.address,
              city: contactForm.city,
              pinCode: contactForm.pinCode,
              state: contactForm.state,
              googleMapLink: contactForm.googleMapLink,
              auditionType: contactForm.auditionType,
              auditionDeadline: contactForm.auditionDeadline,
              auditionScript: contactForm.auditionScript,
              auditionInstructions: contactForm.auditionInstructions,
              auditionFileName: contactForm.auditionFileName,
            },
          };

          setMessages((prev) => [...prev, newOfferMessage]);
        }

        // Reset form
        setContactForm({
          category: "Cast",
          subCategory: "",
          role: "",
          productionType: "",
          pay: "",
          location: "",
          shootDateFrom: "",
          shootDateTo: "",
          respondBy: "",
          subject: "",
          message: "",
          jobDescription: "",
          roleDescription: "",
          characterArc: "",
          scenesEpisodes: "",
          relationship: "",
          characterType: "",
          dialogueAmount: "",
          paymentBasis: "",
          paymentAmount: "",
          address: "",
          city: "",
          pinCode: "",
          state: "",
          googleMapLink: "",
          auditionType: "",
          auditionDeadline: "",
          auditionScript: "",
          auditionInstructions: "",
          auditionFileName: "",
        });
        return `Offer sent! You can now message ${selectedTalent?.name}.`;
      },
      error: "Failed to send message",
    });
  };

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;

    const newMessage = {
      id: Date.now().toString(),
      text: chatMessage,
      sender: "me" as const,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, newMessage]);
    setChatMessage("");

    // Simulate reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: "Thanks for reaching out! I'll review the details and get back to you shortly.",
          sender: "them",
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }, 2000);
  };

  const handleViewFullProfile = () => {
    if (!selectedTalent) return;
    toast.success(`Opening full profile for ${selectedTalent.name}`);
    // Simulate opening a new tab/window
    window.open(`#/talent/${selectedTalent.id}`, "_blank");
  };

  const openChat = () => {
    if (selectedTalent) {
      setIsChatOpen(true);
      // If we opened chat but it's empty (maybe re-opened), ensure at least the offer is there if contacted
      if (contactedIds.includes(selectedTalent.id) && messages.length === 0) {
        setMessages([
          {
            id: "1",
            text: "OFFER SENT\n\n(View details in 'Offers' tab)",
            sender: "me",
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
      }
    }
  };

  const queryParams = useMemo(
    () => ({
      page,
      search: searchTerm || "",
      user_type: filterType !== "all" ? filterType.toLowerCase() : "",
      department: filterDepartment !== "all" ? filterDepartment : "",
      subdepartment: filterSubcategory !== "all" ? filterSubcategory : "",
    }),
    [page, searchTerm, filterType, filterDepartment, filterSubcategory],
  );

  const { data, isFetching, isLoading } = useGetTalentsQuery(queryParams);

  console.log("API RESPONSE", data);

  useEffect(() => {
    const rawData = data as any;
    const results = rawData?.data?.results || rawData?.results;
    if (!results) return;

    setTalents((prev) => {
      if (page === 1) return results;

      const existingIds = new Set(prev.map((t) => t.id));

      const newItems = results.filter(
        (item: any) => !existingIds.has(item.id),
      );

      return [...prev, ...newItems];
    });
  }, [data, page]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
    setTalents([]);
  }, [searchTerm, filterType, filterDepartment, filterSubcategory]);

  const loadMore = useCallback(() => {
    const rawData = data as any;
    const next = rawData?.data?.links?.next || rawData?.links?.next || rawData?.page?.next;
    if (isFetching || !next) return;
    setPage((prev) => prev + 1);
  }, [isFetching, data]);

  const loadMoreRef = useIntersection(loadMore);

  console.log("SELECTED TALENT", selectedTalent);

  return (
    <div className="space-y-6 w-full min-w-0 overflow-x-hidden">
      <Sheet open={!!selectedTalent} onOpenChange={(open) => !open && setSelectedTalent(null)}>
        <SheetContent className="w-full sm:max-w-2xl lg:max-w-[1000px] p-0 h-full overflow-hidden flex flex-col border-none shadow-2xl sm:w-[90vw] md:w-[80vw] xl:w-[1000px]">
          <SheetHeader className="sr-only">
            <SheetTitle>Talent Profile</SheetTitle>
            <SheetDescription>Details of the selected talent</SheetDescription>
          </SheetHeader>
          {selectedTalent && (
            <TalentProfile
              setSelectedTalent={setSelectedTalent}
              selectedTalent={selectedTalent}
            />
          )}
        </SheetContent>
      </Sheet>

      <div className="flex flex-col flex-1">
          {/* Sticky Header and Filters Container */}
          <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm pt-4 pb-4 px-6 space-y-4 border-b border-zinc-200">
            <TalentHeader onAddTalent={() => setIsAddTalentOpen(true)} />

            <TalentFilters
              searchQuery={searchTerm}
              setSearchQuery={setSearchTerm}
              filterType={filterType}
              setFilterType={setFilterType}
              showContactedOnly={showContactedOnly}
              setShowContactedOnly={setShowContactedOnly}
              contactedIdsCount={contactedIds.length}
              viewMode={viewMode}
              setViewMode={(v) => setViewMode(v as "grid" | "list")}
              filterDepartment={filterDepartment}
              setFilterDepartment={setFilterDepartment}
              departments={departments}
              isDeptLoading={isDeptLoading}
              totalCounts={filteredTalents.length}
              filterSubcategory={filterSubcategory}
              setFilterSubcategory={setFilterSubcategory}
            />
          </div>

          <div className="p-6 pt-2 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Stat 1: Filtered Results - Shows current view */}
            <Card className="relative overflow-hidden border-l-4 border-l-[#007FFF] hover:shadow-lg transition-all">
              <div className="absolute top-0 right-0 w-14 h-14 bg-linear-to-br from-[#007FFF]/10 to-transparent rounded-bl-full"></div>
              <CardHeader className="pb-2 pt-4">
                <div className="flex items-center justify-between mb-1">
                  <CardDescription className="text-[10px] font-semibold uppercase tracking-wide text-zinc-600">
                    Current Results
                  </CardDescription>
                  <Filter className="w-3.5 h-3.5 text-[#007FFF]" />
                </div>
                <CardTitle className="text-3xl font-bold text-zinc-900">
                  {(data as any)?.data?.total_count ||
                    (data as any)?.total_count ||
                    talents.length}
                </CardTitle>
                <div className="text-[10px] text-zinc-500 mt-0.5 flex items-center gap-1">
                  <span className="font-medium">
                    {Math.round((filteredTalents.length / talents.length) * 100)}%
                  </span>
                  <span>of {talents.length} total</span>
                </div>
              </CardHeader>
            </Card>

            {/* Stat 2: Premium Talent - High rated (4+ stars) */}
            <Card className="relative overflow-hidden border-l-4 border-l-amber-500 hover:shadow-lg transition-all">
              <div className="absolute top-0 right-0 w-14 h-14 bg-linear-to-br from-amber-500/10 to-transparent rounded-bl-full"></div>
              <CardHeader className="pb-2 pt-4">
                <div className="flex items-center justify-between mb-1">
                  <CardDescription className="text-[10px] font-semibold uppercase tracking-wide text-zinc-600">
                    Premium Talent
                  </CardDescription>
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                </div>
                <CardTitle className="text-3xl font-bold text-zinc-900">
                  {filteredTalents.filter((t) => t.rating >= 4).length}
                </CardTitle>
                <div className="text-[10px] text-zinc-500 mt-0.5 flex items-center gap-1">
                  <span className="font-medium">4+ Star</span>
                  <span>• Highly Rated</span>
                </div>
              </CardHeader>
            </Card>

            {/* Stat 3: Active Conversations - Clickable filter */}
            <Card
              className={`relative overflow-hidden border-l-4 cursor-pointer transition-all ${
                showContactedOnly
                  ? "border-l-emerald-600 ring-2 ring-emerald-500 bg-emerald-50/30 shadow-lg"
                  : "border-l-emerald-500 hover:shadow-lg hover:bg-emerald-50/20"
              }`}
              onClick={() => setShowContactedOnly(!showContactedOnly)}
            >
              <div className="absolute top-0 right-0 w-14 h-14 bg-linear-to-br from-emerald-500/10 to-transparent rounded-bl-full"></div>
              <CardHeader className="pb-2 pt-4">
                <div className="flex items-center justify-between mb-1">
                  <CardDescription
                    className={`text-[10px] font-semibold uppercase tracking-wide ${showContactedOnly ? "text-emerald-700" : "text-zinc-600"}`}
                  >
                    Active Chats
                  </CardDescription>
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <CardTitle className="text-3xl font-bold text-emerald-600">
                  {contactedIds.length}
                </CardTitle>
                <div className="text-[10px] mt-0.5 flex items-center gap-1">
                  <span
                    className={
                      showContactedOnly
                        ? "text-emerald-700 font-medium"
                        : "text-zinc-500"
                    }
                  >
                    {showContactedOnly
                      ? "Filtered • Click to show all"
                      : "Click to filter view"}
                  </span>
                </div>
              </CardHeader>
            </Card>

            {/* Stat 4: Available Talent - Not yet contacted */}
            <Card className="relative overflow-hidden border-l-4 border-l-blue-500 hover:shadow-lg transition-all">
              <div className="absolute top-0 right-0 w-14 h-14 bg-linear-to-br from-blue-500/10 to-transparent rounded-bl-full"></div>
              <CardHeader className="pb-2 pt-4">
                <div className="flex items-center justify-between mb-1">
                  <CardDescription className="text-[10px] font-semibold uppercase tracking-wide text-zinc-600">
                    Available
                  </CardDescription>
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <CardTitle className="text-3xl font-bold text-zinc-900">
                  {
                    filteredTalents.filter((t) => !contactedIds.includes(t.id))
                      .length
                  }
                </CardTitle>
                <div className="text-[10px] text-zinc-500 mt-0.5 flex items-center gap-1">
                  <span className="font-medium">Not Contacted</span>
                  <span>• Ready to reach</span>
                </div>
              </CardHeader>
            </Card>
          </div>

          {/* Talent Grid/List */}
          {viewMode === "grid" ? (
            <GridCard
              talents={filteredTalents}
              setSelectedTalent={setSelectedTalent}
              isLoading={isLoading}
            />
          ) : (
            <ListCard
              talents={filteredTalents}
              setSelectedTalent={setSelectedTalent}
              isLoading={isLoading}
            />
          )}

          {/* Intersection Trigger */}
          <div ref={loadMoreRef} className="h-10" />

          {isFetching && (
            <p className="text-center py-4 text-sm text-muted-foreground">
              Loading more talents...
            </p>
          )}
          </div>
          </div>
      </div>
  );
}

