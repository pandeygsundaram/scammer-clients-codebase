import { useState, useEffect, useRef } from "react";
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

  async function fetchDepartments(): Promise<Department[]> {
    const res: any = await api.get("/department");
    return res;
  }

  const [departments, setDepartments] = useState<Department[]>([]);
  const [isDeptLoading, setIsDeptLoading] = useState(false);

  const [filterDepartment, setFilterDepartment] = useState<string>("all");
  const [filterSubcategory, setFilterSubcategory] = useState<string>("all");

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
    setFilterSubcategory("all");
  }, [filterDepartment]);

  // Enhanced persistence with sessionStorage fallback
  const [searchTerm, setSearchTerm] = useState(() => {
    return (
      sessionStorage.getItem("filmcast_searchTerm") ||
      localStorage.getItem("filmcast_searchTerm") ||
      ""
    );
  });

  const [filterType, setFilterType] = useState<string>(() => {
    return (
      sessionStorage.getItem("filmcast_filterType") ||
      localStorage.getItem("filmcast_filterType") ||
      "all"
    );
  });

  // Initialize selectedTalent with enhanced persistence
  const [selectedTalent, setSelectedTalent] = useState<null>(() => {
    const sessionId = sessionStorage.getItem("filmcast_selectedTalentId");
    const localId = localStorage.getItem("filmcast_selectedTalentId");
    const savedId = sessionId || localId;
    if (savedId) {
      return [].find((t) => t.id === parseInt(savedId)) || null;
    }
    return null;
  });

  const [viewMode, setViewMode] = useState<"grid" | "list">(() => {
    return (
      sessionStorage.getItem("filmcast_viewMode") ||
      (localStorage.getItem("filmcast_viewMode") as "grid" | "list") ||
      "grid"
    );
  });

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
    setFilterSubcategory("all");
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

  // const filteredTalents = talents.filter((talent) => {
  //   const matchesSearch =
  //     talent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     talent.skills.some((skill) =>
  //       skill.toLowerCase().includes(searchTerm.toLowerCase()),
  //     );

  //   const matchesType = filterType === "all" || talent.type === filterType;
  //   const matchesDepartment =
  //     filterDepartment === "all" || talent.department === filterDepartment;
  //   const matchesSubcategory =
  //     filterSubcategory === "all" || talent.department === filterSubcategory;
  //   const matchesContacted =
  //     !showContactedOnly || contactedIds.includes(talent.id);

  //   return (
  //     matchesSearch &&
  //     matchesType &&
  //     matchesDepartment &&
  //     matchesSubcategory &&
  //     matchesContacted
  //   );
  // });

  const filteredTalents = talents.filter((t) => {
    if (filterDepartment !== "all" && t.department_id !== filterDepartment)
      return false;

    if (
      filterSubcategory !== "all" &&
      t.sub_department_id !== filterSubcategory
    )
      return false;

    return true;
  });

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

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between border border-zinc-200 shadow-sm rounded-xl p-4 bg-gradient-to-br from-white to-zinc-50/30">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900">
            Talent Database
          </h2>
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
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-10"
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
            <div className="flex gap-2 items-center overflow-x-auto pb-2">
              <div className="flex items-center gap-2 pr-4 border-r border-zinc-300">
                <span className="font-bold text-zinc-900 leading-none text-[20px]">
                  {filteredTalents.length.toLocaleString()}
                </span>
                <span className="text-sm text-zinc-500 whitespace-nowrap">
                  talents
                </span>
              </div>

              <span className="text-sm text-zinc-600 font-medium whitespace-nowrap">
                Departments:
              </span>

              <Button
                variant={filterDepartment === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterDepartment("all")}
                className={
                  filterDepartment === "all"
                    ? "bg-[#007FFF] hover:bg-[#0066CC] h-8 whitespace-nowrap"
                    : "h-8 whitespace-nowrap"
                }
              >
                All
              </Button>

              {isDeptLoading && (
                <span className="text-xs text-zinc-500 ml-2">Loading…</span>
              )}

              {departments.map((dept) => (
                <Button
                  key={dept.id}
                  variant={filterDepartment === dept.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterDepartment(dept.id)}
                  className={
                    filterDepartment === dept.id
                      ? "bg-[#007FFF] hover:bg-[#0066CC] h-8 whitespace-nowrap"
                      : "h-8 whitespace-nowrap"
                  }
                >
                  {dept.name}
                </Button>
              ))}
            </div>

            {/* Third Row: Sub-department Filters */}
            {filterDepartment !== "all" && (
              <div className="flex gap-2 items-center overflow-x-auto pb-3 pt-3 border-t border-zinc-200 bg-gradient-to-r from-zinc-50/50 to-transparent px-1">
                <span className="text-xs text-zinc-500 font-semibold mr-2 whitespace-nowrap tracking-wide uppercase">
                  Roles:
                </span>

                <Button
                  variant={filterSubcategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterSubcategory("all")}
                  className={
                    filterSubcategory === "all"
                      ? "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 h-8 text-xs whitespace-nowrap shadow-sm font-medium border-0"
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
                          ? "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 h-8 text-xs whitespace-nowrap shadow-sm font-medium border-0"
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
          <div className="absolute top-0 right-0 w-14 h-14 bg-gradient-to-br from-[#007FFF]/10 to-transparent rounded-bl-full"></div>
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
          <div className="absolute top-0 right-0 w-14 h-14 bg-gradient-to-br from-amber-500/10 to-transparent rounded-bl-full"></div>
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
          <div className="absolute top-0 right-0 w-14 h-14 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-full"></div>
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
          <div className="absolute top-0 right-0 w-14 h-14 bg-gradient-to-br from-blue-500/10 to-transparent rounded-bl-full"></div>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[].map((talent) => (
            <Card
              key={talent.id}
              className={`group overflow-hidden hover:shadow-lg transition-all duration-300 border cursor-pointer ${
                contactedIds.includes(talent.id)
                  ? "border-green-500/40 bg-green-50/30"
                  : "border-zinc-200 hover:border-zinc-300"
              }`}
              onClick={() => setSelectedTalent(talent)}
            >
              {/* Image - Clean, No Overlays */}
              <div className="relative w-full h-64 bg-zinc-100 overflow-hidden">
                <img
                  src={talent.photo}
                  alt={talent.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <CardContent className="p-3">
                {/* Row 1: Name + Status */}
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      <h3 className="font-semibold text-lg text-zinc-900 leading-tight">
                        {talent.name}
                      </h3>
                      <Badge
                        variant={
                          talent.type === "Cast" ? "default" : "secondary"
                        }
                        className={`text-[10px] px-2 py-0.5 flex-shrink-0 ${
                          talent.type === "Cast"
                            ? "bg-blue-100 text-blue-700 border-blue-200"
                            : "bg-purple-100 text-purple-700 border-purple-200"
                        }`}
                      >
                        {talent.type}
                      </Badge>
                    </div>
                    {contactedIds.includes(talent.id) && (
                      <Badge className="text-[10px] px-2 py-0.5 bg-green-100 text-green-700 border-green-200 w-fit">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Contacted
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Row 2: Department · Experience · Languages */}
                <p className="text-xs text-zinc-600 truncate mb-1.5">
                  {talent.department} · {talent.experience} ·{" "}
                  {talent.languages?.join(", ") || "N/A"}
                </p>

                {/* Row 3: Location */}
                <div className="flex items-center gap-1.5 mb-2.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                  <span className="text-xs text-zinc-600 truncate">
                    {talent.location}
                  </span>
                </div>

                {/* Row 4: Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs h-9 border-zinc-300 hover:bg-zinc-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      toast.success(`${talent.name} added to budget`);
                    }}
                  >
                    Add Budget
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 text-xs h-9 bg-[#007FFF] hover:bg-[#0066CC]"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTalent(talent);
                    }}
                  >
                    View Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="flex flex-col gap-2 animate-in fade-in duration-500 p-3">
              {paginatedTalents.map((talent) => (
                <Card
                  key={talent.id}
                  className={`group overflow-hidden hover:shadow-md transition-all duration-300 border cursor-pointer rounded-[14px] ${
                    contactedIds.includes(talent.id)
                      ? "border-green-500/40 bg-green-50/30"
                      : "border-zinc-200 hover:border-zinc-300"
                  }`}
                  onClick={() => setSelectedTalent(talent)}
                >
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    {/* Square Image */}
                    <div className="relative w-16 h-16 bg-zinc-100 overflow-hidden flex-shrink-0 ring-2 ring-zinc-200/50 rounded-[14px]">
                      <img
                        src={talent.photo}
                        alt={talent.name}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-all duration-500 group-hover:scale-110 group-hover:brightness-105 rounded-[10px]"
                      />
                    </div>

                    {/* Left section: Name and details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <h3 className="font-semibold text-sm text-zinc-900 leading-tight">
                          {talent.name}
                        </h3>
                        <Badge
                          variant={
                            talent.type === "Cast" ? "default" : "secondary"
                          }
                          className={`text-[9px] px-1.5 py-0 flex-shrink-0 ${
                            talent.type === "Cast"
                              ? "bg-blue-100 text-blue-700 border-blue-200"
                              : "bg-purple-100 text-purple-700 border-purple-200"
                          }`}
                        >
                          {talent.type}
                        </Badge>
                        {contactedIds.includes(talent.id) && (
                          <Badge className="text-[9px] px-1.5 py-0 bg-green-100 text-green-700 border-green-200">
                            <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                            Contacted
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mb-1 text-[12px] text-zinc-600">
                        <div className="flex items-center gap-1">
                          <Film className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                          <span className="truncate">{talent.department}</span>
                        </div>
                        <span className="text-zinc-400">·</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                          <span className="truncate">{talent.experience}</span>
                        </div>
                        <span className="text-zinc-400">·</span>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                          <span className="truncate">
                            {talent.languages?.join(", ") || "N/A"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                        <span className="text-[12px] text-zinc-600 truncate">
                          {talent.location}
                        </span>
                      </div>
                    </div>

                    {/* Right section: Action buttons */}
                    <div className="flex gap-1.5 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-[14px] h-7 px-2.5 border-zinc-300 hover:bg-zinc-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          toast.success(`${talent.name} added to budget`);
                        }}
                      >
                        Add Budget
                      </Button>
                      <Button
                        size="sm"
                        className="text-[14px] h-7 px-2.5 bg-[#007FFF] hover:bg-[#0066CC]"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTalent(talent);
                        }}
                      >
                        View Profile
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Talent Detail Sheet */}
      {selectedTalent && (
        <Sheet
          open={!!selectedTalent}
          onOpenChange={(open) => {
            if (!open) handleSetSelectedTalent(null);
          }}
        >
          <SheetContent
            side="right"
            className="w-[90vw] sm:max-w-3xl flex flex-col p-0 h-full bg-white"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>{selectedTalent?.name} - Talent Profile</SheetTitle>
              <SheetDescription>
                View complete profile information including experience, skills,
                and availability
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
                          selectedTalent?.photo ||
                          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop"
                        }
                        className="w-full h-full object-cover"
                        alt={selectedTalent?.name || "Talent"}
                      />
                    </div>

                    {/* Photo Gallery Grid */}
                    <div className="flex-1 space-y-2">
                      {/* Portrait / Full Body Shots */}
                      <div className="grid grid-cols-4 gap-2">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={`portrait-${i}`}
                            className="aspect-[3/4] overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF] transition-colors"
                            onClick={() => {
                              setCurrentPhotoIndex(i);
                              setIsLightboxOpen(true);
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
                        {[1, 2].map((i) => (
                          <div
                            key={`landscape-${i}`}
                            className="aspect-[16/10] overflow-hidden border border-zinc-300 bg-zinc-100 cursor-pointer hover:border-[#5B8DEF] transition-colors"
                            onClick={() => {
                              setCurrentPhotoIndex(i + 4);
                              setIsLightboxOpen(true);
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
                        View All Photos (24) ��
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
                        {selectedTalent?.name}
                      </h2>

                      {/* Professional Roles */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge
                          variant="secondary"
                          className="bg-[#007FFF]/10 text-[#007FFF] hover:bg-[#007FFF]/20 border-0 rounded-md px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide"
                        >
                          {selectedTalent?.type}
                        </Badge>
                        <span className="text-zinc-400">·</span>
                        <span className="text-[#5B8DEF] font-medium">
                          {selectedTalent?.department}
                        </span>
                        <span className="text-zinc-400">·</span>
                        <div className="flex items-center gap-1.5">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="font-semibold">
                            {selectedTalent?.rating}
                          </span>
                        </div>
                      </div>

                      {/* Location */}
                      <div className="flex items-center gap-3 mb-3 text-sm text-zinc-600">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-zinc-500" />
                          <span>{selectedTalent?.location}</span>
                        </div>
                      </div>

                      {/* Contact Information */}
                      <div className="space-y-1.5 text-sm">
                        <div className="flex items-center gap-2 text-zinc-700">
                          <UserCog className="w-4 h-4 text-zinc-500" />
                          <span className="font-medium">Gender:</span>
                          <span>{selectedTalent?.gender}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Social Media & Action Buttons */}
                    <div className="flex flex-col gap-4 min-w-[180px]">
                      {/* Social Media Section */}
                      <div className="flex items-center gap-3">
                        <button className="w-8 h-8 rounded-full bg-zinc-600 flex items-center justify-center hover:bg-zinc-700 transition-colors">
                          <Share2 className="w-3.5 h-3.5 text-white" />
                        </button>
                        <div className="flex items-center gap-3 border-l-2 border-zinc-300 pl-3">
                          <button className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center hover:opacity-90 transition-opacity">
                            <Facebook className="w-3.5 h-3.5 text-white fill-white" />
                          </button>
                          <button className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center hover:opacity-90 transition-opacity">
                            <Instagram className="w-3.5 h-3.5 text-white" />
                          </button>
                          <button className="w-8 h-8 rounded-full bg-[#FF0000] flex items-center justify-center hover:opacity-90 transition-opacity">
                            <Youtube className="w-3.5 h-3.5 text-white fill-white" />
                          </button>
                          <button className="w-8 h-8 rounded-full bg-[#1DA1F2] flex items-center justify-center hover:opacity-90 transition-opacity">
                            <Twitter className="w-3.5 h-3.5 text-white fill-white" />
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
                            contactedIds.includes(selectedTalent?.id ?? -1)
                              ? openChat()
                              : setIsContactOpen(true)
                          }
                        >
                          {contactedIds.includes(selectedTalent?.id ?? -1)
                            ? "Open Chat"
                            : "Send Msg"}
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
                              {`${selectedTalent?.name} is a versatile and dedicated ${selectedTalent?.department} professional based in ${selectedTalent?.location}. With over ${selectedTalent?.experience} of industry experience, they have honed their craft in various challenging roles. Known for a strong work ethic, adaptability, and a collaborative spirit.`}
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
                                    {selectedTalent?.gender}
                                  </div>
                                </div>
                                {selectedTalent?.type === "Cast" && (
                                  <div className="group">
                                    <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                      Playing Age
                                    </div>
                                    <div className="text-sm text-zinc-900 font-medium">
                                      {(selectedTalent?.age ?? 25) - 2} -{" "}
                                      {(selectedTalent?.age ?? 25) + 3} Years
                                    </div>
                                  </div>
                                )}
                                <div className="group">
                                  <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                    Ethnicity
                                  </div>
                                  <div className="text-sm text-zinc-900 font-medium">
                                    South Asian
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
                        {selectedTalent?.type === "Cast" && (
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
                                    {selectedTalent?.height || "N/A"}
                                  </div>
                                </div>
                                <div className="group">
                                  <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                    Weight
                                  </div>
                                  <div className="text-sm text-zinc-900 font-medium">
                                    {selectedTalent?.weight || "N/A"}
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
                                    {selectedTalent?.complexion || "Fair"}
                                  </div>
                                </div>
                                <div className="group">
                                  <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                    Eye Colour
                                  </div>
                                  <div className="text-sm text-zinc-900 font-medium">
                                    {selectedTalent?.eyeColor || "N/A"}
                                  </div>
                                </div>
                                <div className="group">
                                  <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">
                                    Hair Colour
                                  </div>
                                  <div className="text-sm text-zinc-900 font-medium">
                                    {selectedTalent?.hairColor || "N/A"}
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
                              {selectedTalent?.portfolioLink && (
                                <li>
                                  <a
                                    href={selectedTalent?.portfolioLink}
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
                                    <Instagram className="w-4 h-4" />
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
                                <li>
                                  • Cine & TV Artists Association (CINTAA)
                                </li>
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
                                Bollywood (Hindi) · Tollywood (Tamil) ·
                                Sandalwood (Karnataka)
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
                                  {[
                                    {
                                      title: "Lost in Translation",
                                      role: "Charlotte",
                                      department: "Lead Role",
                                      dir: "Sofia Coppola",
                                      year: "2023",
                                      production: "American Zoetrope",
                                      awards: ["Best Performance - Cannes"],
                                    },
                                    {
                                      title: "The Grand Hotel",
                                      role: "M. Gustave",
                                      department: "Supporting Role",
                                      dir: "Wes Anderson",
                                      year: "2022",
                                      production: "Fox Searchlight Pictures",
                                      awards: [],
                                    },
                                    {
                                      title: "Midnight Express",
                                      role: "Billy Hayes",
                                      department: "Lead Role",
                                      dir: "Alan Parker",
                                      year: "2021",
                                      production: "Columbia Pictures",
                                      awards: ["Best Actor Nomination - BAFTA"],
                                    },
                                    {
                                      title: "Solar Flare",
                                      role: "Dr. Chen",
                                      department: "Ensemble Cast",
                                      dir: "Sci-Fi Collective",
                                      year: "2021",
                                      production: "Warner Bros.",
                                      awards: [],
                                    },
                                    {
                                      title: "The Last Stand",
                                      role: "Agent Mills",
                                      department: "Recurring Character",
                                      dir: "Action Studios",
                                      year: "2020",
                                      production: "Lionsgate",
                                      awards: [],
                                    },
                                  ].map((film, i) => (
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
                                            {film.awards.length > 0 && (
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
                                  ))}
                                </div>
                              </TabsContent>

                              <TabsContent value="tv" className="m-0">
                                <div className="space-y-4">
                                  {[
                                    {
                                      title: "City Lights",
                                      role: "Detective Sarah Morgan",
                                      department: "Main Cast",
                                      network: "HBO",
                                      year: "2024",
                                      production: "HBO Entertainment",
                                      type: "Drama Series",
                                      episodes: "Season 1, 8 Episodes",
                                      awards: [],
                                    },
                                    {
                                      title: "The Detective",
                                      role: "Maya Patel",
                                      department: "Guest Star",
                                      network: "Netflix",
                                      year: "2023",
                                      production: "Netflix Studios",
                                      type: "Crime Thriller",
                                      episodes: "Episode 5",
                                      awards: [],
                                    },
                                    {
                                      title: "Morning Show",
                                      role: "Reporter Alex",
                                      department: "Recurring Role",
                                      network: "Apple TV+",
                                      year: "2022",
                                      production: "Apple Studios",
                                      type: "Drama Series",
                                      episodes: "Season 2, 4 Episodes",
                                      awards: [
                                        "Outstanding Guest Performance - Emmy Nominated",
                                      ],
                                    },
                                  ].map((show, i) => (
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
                                            <span className="text-zinc-400">
                                              •
                                            </span>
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
                                  {[
                                    {
                                      title: "Hamlet",
                                      role: "Ophelia",
                                      department: "Lead Role",
                                      venue: "Royal Theatre",
                                      year: "2021",
                                      location: "London, UK",
                                      director: "Kenneth Branagh",
                                      awards: ["Best Actress - Theatre Awards"],
                                    },
                                    {
                                      title: "A Doll's House",
                                      role: "Nora Helmer",
                                      department: "Protagonist",
                                      venue: "City Stage",
                                      year: "2019",
                                      location: "New York, NY",
                                      director: "Ivo van Hove",
                                      awards: [],
                                    },
                                    {
                                      title: "The Seagull",
                                      role: "Nina Zarechnaya",
                                      department: "Lead Role",
                                      venue: "Arts Center",
                                      year: "2018",
                                      location: "Los Angeles, CA",
                                      director: "Sam Gold",
                                      awards: [],
                                    },
                                  ].map((play, i) => (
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
                                            <span className="text-zinc-400">
                                              •
                                            </span>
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
                                  {[
                                    {
                                      title: "Echo",
                                      role: "Protagonist",
                                      department: "Lead Role",
                                      director: "Jane Smith",
                                      year: "2020",
                                      duration: "15 min",
                                      note: "Sundance Official Selection",
                                      awards: [
                                        "Best Short Film - Sundance",
                                        "Audience Choice Award",
                                      ],
                                    },
                                    {
                                      title: "Silence",
                                      role: "Emma",
                                      department: "Lead Role",
                                      director: "Film School Collective",
                                      year: "2019",
                                      duration: "12 min",
                                      note: "Student Film Project",
                                      awards: [],
                                    },
                                  ].map((film, i) => (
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
                                            <span className="text-zinc-400">
                                              •
                                            </span>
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
                                    {selectedTalent?.experience}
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
                                  <span className="ml-1 text-zinc-700">
                                    Mid
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-200"></div>
                                  <span className="ml-1 text-zinc-700">
                                    Basic
                                  </span>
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
                                  {selectedTalent?.skills?.map((skill, i) => (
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

                          <div className="space-y-6">
                            {/* Rate Structure */}
                            <div>
                              <div className="text-sm font-semibold text-zinc-900 mb-3">
                                Rate Structure
                              </div>
                              <div className="grid grid-cols-3 gap-4">
                                {/* Daily Hire */}
                                <div className="bg-white border border-zinc-200 rounded-lg p-4 hover:shadow-lg hover:border-zinc-300 transition-all duration-200">
                                  <div className="flex items-start justify-between mb-3">
                                    <h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wide leading-tight">
                                      Daily Hire
                                    </h3>
                                    <Badge className="bg-zinc-100 hover:bg-zinc-100 text-zinc-700 border-0 text-[10px] font-semibold px-2.5 py-1 uppercase tracking-wider">
                                      Negotiable
                                    </Badge>
                                  </div>
                                  <div className="mb-1">
                                    <div className="text-3xl font-bold text-zinc-900 tracking-tight leading-none">
                                      ₹17,500
                                    </div>
                                  </div>
                                  <div className="text-xs font-medium text-zinc-500 mb-3 uppercase tracking-wide leading-relaxed">
                                    per day
                                  </div>
                                  <div className="pt-3 border-t border-zinc-200">
                                    <div className="flex justify-between items-baseline">
                                      <span className="text-xs font-medium text-zinc-500 leading-relaxed">
                                        Allowance
                                      </span>
                                      <span className="text-xs font-semibold text-zinc-900 leading-relaxed">
                                        ₹2,500
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Monthly Package */}
                                <div className="bg-white border border-zinc-200 rounded-lg p-4 hover:shadow-lg hover:border-zinc-300 transition-all duration-200">
                                  <div className="flex items-start justify-between mb-3">
                                    <h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wide leading-tight">
                                      Monthly Package
                                    </h3>
                                    <Badge className="bg-zinc-100 hover:bg-zinc-100 text-zinc-700 border-0 text-[10px] font-semibold px-2.5 py-1 uppercase tracking-wider">
                                      Negotiable
                                    </Badge>
                                  </div>
                                  <div className="mb-1">
                                    <div className="text-3xl font-bold text-zinc-900 tracking-tight leading-none">
                                      ₹3,50,000
                                    </div>
                                  </div>
                                  <div className="text-xs font-medium text-zinc-500 mb-3 uppercase tracking-wide leading-relaxed">
                                    for 30 days • ₹11,667/day
                                  </div>
                                  <div className="pt-3 border-t border-zinc-200">
                                    <div className="flex justify-between items-baseline mb-1">
                                      <span className="text-xs font-medium text-zinc-500 leading-relaxed">
                                        Allowance
                                      </span>
                                      <span className="text-xs font-semibold text-zinc-900 leading-relaxed">
                                        ₹2,500/day
                                      </span>
                                    </div>
                                    <div className="text-xs text-zinc-400 italic leading-relaxed mt-1">
                                      (may be included or extra)
                                    </div>
                                  </div>
                                </div>

                                {/* Complete Project */}
                                <div className="bg-white border border-zinc-200 rounded-lg p-4 hover:shadow-lg hover:border-zinc-300 transition-all duration-200">
                                  <div className="flex items-start justify-between mb-3">
                                    <h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wide leading-tight">
                                      Complete Project
                                    </h3>
                                    <Badge className="bg-zinc-100 hover:bg-zinc-100 text-zinc-700 border-0 text-[10px] font-semibold px-2.5 py-1 uppercase tracking-wider">
                                      Negotiable
                                    </Badge>
                                  </div>
                                  <div className="mb-1">
                                    <div className="text-3xl font-bold text-zinc-900 tracking-tight leading-none">
                                      ₹6,75,000
                                    </div>
                                  </div>
                                  <div className="text-xs font-medium text-zinc-500 mb-3 uppercase tracking-wide leading-relaxed">
                                    for 45 days • ₹15,000/day
                                  </div>
                                  <div className="pt-3 border-t border-zinc-200">
                                    <div className="flex justify-between items-baseline mb-1">
                                      <span className="text-xs font-medium text-zinc-500 leading-relaxed">
                                        Allowance
                                      </span>
                                      <span className="text-xs font-semibold text-zinc-900 leading-relaxed">
                                        ₹2,500/day
                                      </span>
                                    </div>
                                    <div className="text-xs text-zinc-400 italic leading-relaxed mt-1">
                                      (may be included or extra)
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Personal Staff Requirements */}
                            <div>
                              <div className="text-sm font-semibold text-zinc-900 mb-2">
                                Personal Staff Requirements
                              </div>
                              <div className="text-xs text-zinc-500 mb-3">
                                Entourage members (Per Diem/Batta applies)
                              </div>
                              <ul className="space-y-1.5 text-sm text-zinc-700">
                                <li>• Personal Spot Boy</li>
                                <li>• Personal Makeup Artist</li>
                                <li>• Personal Hair Stylist</li>
                                <li>• Manager</li>
                                <li>• Costume Assistant</li>
                                <li>• Bodyguards (2)</li>
                              </ul>
                            </div>

                            {/* Facilities & Logistics */}
                            <div>
                              <div className="text-sm font-semibold text-zinc-900 mb-2">
                                Facilities & Logistics
                              </div>
                              <div className="text-xs text-zinc-500 mb-3">
                                On-set and travel requirements
                              </div>
                              <ul className="space-y-1.5 text-sm text-zinc-700">
                                <li>
                                  • Single Vanity Van (AC, Attached Washroom)
                                </li>
                                <li>
                                  • Driver + Dedicated Car (SUV Preferred)
                                </li>
                                <li>• Diet Food (Vegan/Keto Options)</li>
                                <li>• Business Class Travel (Flights)</li>
                                <li>• 5-Star Hotel Stay (Single Occupancy)</li>
                              </ul>
                            </div>

                            {/* Special Dietary & Cultural Requirements */}
                            <div>
                              <div className="text-sm font-semibold text-zinc-900 mb-2">
                                Special Requirements
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <Badge className="bg-zinc-100 text-zinc-700 hover:bg-zinc-100 border-0 text-xs px-3 py-1">
                                  Vegan Meals
                                </Badge>
                                <Badge className="bg-zinc-100 text-zinc-700 hover:bg-zinc-100 border-0 text-xs px-3 py-1">
                                  Prayer Room Access
                                </Badge>
                                <Badge className="bg-zinc-100 text-zinc-700 hover:bg-zinc-100 border-0 text-xs px-3 py-1">
                                  No Night Shoots
                                </Badge>
                                <Badge className="bg-zinc-100 text-zinc-700 hover:bg-zinc-100 border-0 text-xs px-3 py-1">
                                  Weekend Off Required
                                </Badge>
                              </div>
                            </div>

                            {/* Payment Terms */}
                            <div>
                              <div className="text-sm font-semibold text-zinc-900 mb-2">
                                Payment Terms
                              </div>
                              <ul className="space-y-1.5 text-sm text-zinc-700">
                                <li>• 25% Advance upon contract signing</li>
                                <li>• 50% Mid-shoot (after 50% completion)</li>
                                <li>
                                  • 25% Final payment within 15 days of wrap
                                </li>
                                <li>• GST Bill will be provided</li>
                                <li>• TDS as per applicable rate</li>
                              </ul>
                            </div>

                            {/* Additional Notes */}
                            <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r">
                              <div className="text-sm font-semibold text-amber-900 mb-1.5">
                                Internship/Student Projects
                              </div>
                              <p className="text-sm text-amber-800 leading-relaxed">
                                Available for unpaid internships or low-budget
                                student projects provided that all logistics
                                (Travel, Food, and Accommodation) are fully
                                covered by production.
                              </p>
                            </div>
                          </div>
                        </section>

                        {/* Entourage & Logistics */}
                        <section id="entourage">
                          <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
                            Entourage & Logistics
                          </h3>

                          <div className="mt-5 grid md:grid-cols-2 gap-6">
                            {/* Personal Staff */}
                            <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-5">
                              <div className="flex items-center gap-2 mb-4">
                                <div className="w-1.5 h-1.5 rounded-full bg-zinc-400"></div>
                                <div className="text-xs font-semibold text-zinc-700 uppercase tracking-wider">
                                  Personal Staff
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Personal Spot Boy
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Makeup Artist
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Hair Stylist
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Manager
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Costume Assistant
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Bodyguards
                                </span>
                              </div>
                            </div>

                            {/* Facilities & Logistics */}
                            <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-5">
                              <div className="flex items-center gap-2 mb-4">
                                <div className="w-1.5 h-1.5 rounded-full bg-zinc-400"></div>
                                <div className="text-xs font-semibold text-zinc-700 uppercase tracking-wider">
                                  Facilities & Logistics
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Single Vanity Van
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Driver + Car
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Diet Food
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  Business Class Travel
                                </span>
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-sm text-zinc-700 hover:border-zinc-300 hover:shadow-sm transition-all duration-150">
                                  5-Star Hotel Stay
                                </span>
                              </div>
                            </div>
                          </div>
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
                                  {selectedTalent?.name}
                                </div>
                                <div>
                                  <span className="font-semibold text-zinc-900">
                                    Bank:
                                  </span>{" "}
                                  HDFC Bank
                                </div>
                                <div>
                                  <span className="font-semibold text-zinc-900">
                                    Account No.:
                                  </span>{" "}
                                  **** 4582
                                </div>
                                <div>
                                  <span className="font-semibold text-zinc-900">
                                    IFSC Code:
                                  </span>{" "}
                                  HDFC0001234
                                </div>
                                <div>
                                  <span className="font-semibold text-zinc-900">
                                    GST Billing:
                                  </span>{" "}
                                  Available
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
                                  {selectedTalent?.email?.split("@")[0]}
                                  @okhdfcbank
                                </code>
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-zinc-900 mb-2">
                                  Payment Gateway
                                </div>
                                <div className="text-sm text-zinc-700">
                                  Razorpay · Stripe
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
                            working with {selectedTalent?.name || "this talent"}
                            .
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
                  toast.success(`${selectedTalent?.name} added to Budget list`);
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
                  toast.success(`${selectedTalent?.name} added to cart`);
                }}
              >
                Add to cart
              </Button>
              <Button
                variant="outline"
                className="flex-1 h-10 text-base font-semibold border-zinc-300 hover:bg-zinc-50 text-[14px]"
                onClick={() => handleSetSelectedTalent(null)}
              >
                Close
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
