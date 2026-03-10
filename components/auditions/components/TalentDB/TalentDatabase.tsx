import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "../ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { toast } from "sonner";
import { api } from "@/shared/lib/api/client";
import TalentProfile from "./TalentProfile";
import GridCard from "./GridCard";
import ListCard from "./ListCard";
import { useGetTalentsQuery } from "../../api/talentDatabaseApi";
import { useIntersection } from "../../lib/hooks";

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

export default function TalentDatabase() {
  const [talents, setTalents] = useState<any[]>([]);
  console.log("TALENTS", talents);

  async function fetchDepartments(): Promise<Department[]> {
    const res: any = await api.get("/department");
    return res;
  }

  // Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  // const [selectedCity, setSelectedCity] = useState("All");

  const [departments, setDepartments] = useState<Department[]>([]);
  const [isDeptLoading, setIsDeptLoading] = useState(false);

  const [filterDepartment, setFilterDepartment] = useState<string>("all");
  const [filterSubcategory, setFilterSubcategory] = useState<string>("");
  const [page, setPage] = useState(1);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    setFilterSubcategory("");
  }, [filterDepartment]);

  // Initialize selectedTalent with enhanced persistence
  const [selectedTalent, setSelectedTalent] = useState<any>(null);

  const [showContactedOnly, setShowContactedOnly] = useState(() => {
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
    const session = sessionStorage.getItem("filmcast_messages");
    const local = localStorage.getItem("filmcast_messages");
    const saved = session || local;
    if (saved) return JSON.parse(saved);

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

  const filteredTalents = useMemo(() => {
    return talents.filter((talent) => {
      const query = searchQuery.toLowerCase();

      return (
        (!query ||
          talent.screen_name?.toLowerCase().includes(query) ||
          talent.city?.toLowerCase().includes(query)) &&
        (selectedType === "All" || talent.user_type === selectedType)
      );
    });
  }, [talents, searchQuery, selectedType]);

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
      search: searchTerm || undefined,
      user_type: filterType !== "all" ? filterType.toLowerCase() : undefined,
      department: filterDepartment !== "all" ? filterDepartment : undefined,
      subdepartment:
        filterSubcategory !== "all" ? filterSubcategory : undefined,
    }),
    [page, searchTerm, filterType, filterDepartment, filterSubcategory],
  );

  const { data, isFetching, isLoading } = useGetTalentsQuery(queryParams);

  console.log("API RESPONSE", data);

  useEffect(() => {
    if (!data?.results) return;

    setTalents((prev) => {
      if (page === 1) return data.results;

      const existingIds = new Set(prev.map((t) => t.id));

      const newItems = data.results.filter(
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
    if (isFetching || !data?.links?.next) return;

    setPage((prev) => prev + 1);
  }, [isFetching, data?.links?.next]);

  const loadMoreRef = useIntersection(loadMore);

  console.log("SELECTED TALENT", selectedTalent);

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between border border-zinc-200 shadow-sm rounded-xl p-4 bg-linear-to-br from-white to-zinc-50/30">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900">
            Talent Database
          </h2>
          <h2>{talents && talents.length}</h2>
          <p className="text-sm text-zinc-500 mt-0.5">
            Browse and manage all cast and crew profiles
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsAddTalentOpen(true)}
            className="h-11 px-5 bg-[#007FFF] hover:bg-[#0066CC]"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add New Talent
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Active Chats Filter Badge */}
            {showContactedOnly && (
              <div className="bg-green-50 text-green-700 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 whitespace-nowrap border border-green-200 w-fit">
                <CheckCircle2 className="w-4 h-4" />
                Filtering Active Chats
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0 hover:bg-green-200 rounded-full ml-1"
                  onClick={() => setShowContactedOnly(false)}
                >
                  <XCircle className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}

            {/* First Row: Search, Cast Filter, Active Chats, Grid/List */}
            <div className="flex gap-3 items-center">
              <div className="flex-1 relative min-w-[250px]">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                {/* <Input
                  placeholder="Search by name or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-10"
                /> */}
                <Input
                  placeholder="Search by name, city, location..."
                  value={searchQuery}
                  className="pl-8"
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[150px] h-10">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Cast">Cast</SelectItem>
                  <SelectItem value="Crew">Crew</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant={showContactedOnly ? "default" : "outline"}
                onClick={() => setShowContactedOnly(!showContactedOnly)}
                className={
                  showContactedOnly
                    ? "bg-green-700 hover:bg-green-800 text-white border-transparent h-10"
                    : "text-muted-foreground h-10"
                }
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Active Chats
                {contactedIds.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-2 h-5 px-1.5 bg-white/20 text-current"
                  >
                    {contactedIds.length}
                  </Badge>
                )}
              </Button>

              <Tabs
                value={viewMode}
                onValueChange={(v) => setViewMode(v as "grid" | "list")}
              >
                <TabsList className="h-10">
                  <TabsTrigger value="grid" className="gap-2">
                    <LayoutGrid className="w-4 h-4" />
                    Grid
                  </TabsTrigger>
                  <TabsTrigger value="list" className="gap-2">
                    <List className="w-4 h-4" />
                    List
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Second Row: Department Filter Buttons (API driven) */}
            <div className="flex flex-wrap gap-2 items-center overflow-x-hidden pb-2">
              <div className="flex items-center gap-2 pr-4 border-r border-zinc-300 shrink-0">
                <span className="font-bold text-zinc-900 leading-none text-[20px]">
                  {filteredTalents.length.toLocaleString()}
                </span>
                <span className="text-sm text-zinc-500 whitespace-nowrap">
                  talents
                </span>
              </div>

              <span className="text-sm text-zinc-600 font-medium whitespace-nowrap shrink-0">
                Departments:
              </span>

              <Button
                variant={filterDepartment === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterDepartment("all")}
                className={
                  filterDepartment === "all"
                    ? "bg-[#007FFF] hover:bg-[#0066CC] h-8 whitespace-nowrap shrink-0"
                    : "h-8 whitespace-nowrap shrink-0"
                }
              >
                All
              </Button>

              {isDeptLoading && (
                <span className="text-xs text-zinc-500 ml-2 shrink-0">
                  Loading…
                </span>
              )}

              {departments.map((dept) => (
                <Button
                  key={dept.id}
                  variant={filterDepartment === dept.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterDepartment(dept.id)}
                  className={
                    filterDepartment === dept.id
                      ? "bg-[#007FFF] hover:bg-[#0066CC] h-8 whitespace-nowrap shrink-0"
                      : "h-8 whitespace-nowrap shrink-0"
                  }
                >
                  {dept.name}
                </Button>
              ))}
            </div>

            {/* Third Row: Sub-department Filters */}
            {filterDepartment !== "all" && (
              <div className="flex gap-2 items-center overflow-x-auto pb-3 pt-3 border-t border-zinc-200 bg-linear-to-r from-zinc-50/50 to-transparent px-1">
                <span className="text-xs text-zinc-500 font-semibold mr-2 whitespace-nowrap tracking-wide uppercase">
                  Roles:
                </span>

                <Button
                  variant={filterSubcategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterSubcategory("")}
                  className={
                    filterSubcategory === "all"
                      ? "bg-linear-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 h-8 text-xs whitespace-nowrap shadow-sm font-medium border-0"
                      : "h-8 text-xs whitespace-nowrap hover:bg-zinc-100 hover:border-emerald-300 border-zinc-200"
                  }
                >
                  All Roles
                </Button>

                {departments
                  .find((d) => d.id === filterDepartment)
                  ?.sub_departments.map((sub) => (
                    <Button
                      key={sub.id}
                      variant={
                        filterSubcategory === sub.id ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() => setFilterSubcategory(sub.id)}
                      className={
                        filterSubcategory === sub.id
                          ? "bg-linear-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 h-8 text-xs whitespace-nowrap shadow-sm font-medium border-0"
                          : "h-8 text-xs whitespace-nowrap hover:bg-zinc-100 hover:border-emerald-300 border-zinc-200"
                      }
                    >
                      {sub.name}
                    </Button>
                  ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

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
              {filteredTalents.length}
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

      {/* Talent Detail Sheet */}
      {selectedTalent && (
        <TalentProfile
          setSelectedTalent={setSelectedTalent}
          selectedTalent={selectedTalent}
        />
      )}
    </div>
  );
}
