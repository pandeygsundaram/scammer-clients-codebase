import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Eye,
  IndianRupee,
  MapPin,
  MessageCircle,
  Send,
  Shield,
  Star,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

// Interest Card Component
export const InterestCard = ({
  interest,
  onViewDetails,
  onDismiss,
}: {
  interest: any;
  onViewDetails?: (interest: any) => void;
  onDismiss?: (id: string) => void;
}) => {
  const [showRoleDesc, setShowRoleDesc] = useState(false);
  const [showInDepthRole, setShowInDepthRole] = useState(false);
  const [showAuditionDetails, setShowAuditionDetails] = useState(false);
  const [showResponsePanel, setShowResponsePanel] = useState(false);

  // Accept Rate Tab State
  const [acceptAvailability, setAcceptAvailability] = useState("available");
  const [acceptMessage, setAcceptMessage] = useState("");
  const [acceptAttachmentLink, setAcceptAttachmentLink] = useState("");

  // Counter Offer Tab State
  const [counterAmount, setCounterAmount] = useState("");
  const [counterRateType, setCounterRateType] = useState("perday");
  const [counterAvailability, setCounterAvailability] = useState("available");
  const [customRequirement, setCustomRequirement] = useState("");
  const [selectedRequirements, setSelectedRequirements] = useState<string[]>(
    [],
  );
  const [counterMessage, setCounterMessage] = useState("");
  const [counterAttachmentLink, setCounterAttachmentLink] = useState("");

  // Personal Staff options
  const personalStaffOptions = [
    "Personal Spot Boy",
    "Personal Makeup Artist",
    "Personal Hair Stylist",
    "Manager",
    "Costume Assistant",
    "Bodyguards",
  ];

  // Facilities options
  const facilitiesOptions = [
    "Single Vanity Van",
    "Driver + Car",
    "Diet Food",
    "Business Class Travel",
    "5-Star Hotel Stay",
  ];

  // Toggle requirement selection
  const toggleRequirement = (requirement: string) => {
    setSelectedRequirements((prev) =>
      prev.includes(requirement)
        ? prev.filter((r) => r !== requirement)
        : [...prev, requirement],
    );
  };

  // Add custom requirement
  const addCustomRequirement = () => {
    if (
      customRequirement.trim() &&
      !selectedRequirements.includes(customRequirement.trim())
    ) {
      setSelectedRequirements((prev) => [...prev, customRequirement.trim()]);
      setCustomRequirement("");
    }
  };

  // Generate AI message for Accept tab
  const generateAcceptAIMessage = () => {
    const aiMessage = `Thank you for this wonderful opportunity to work on ${interest.title}. I'm excited to accept the offered rate of ${interest.pay} for the role of ${interest.role}. I'm fully available for the shoot dates ${interest.duration} and look forward to contributing to this ${interest.type} production. Please let me know the next steps.`;
    setAcceptMessage(aiMessage);
  };

  // Generate AI message for Counter tab
  const generateCounterAIMessage = () => {
    const requirementsText =
      selectedRequirements.length > 0
        ? ` Additionally, I would require: ${selectedRequirements.join(", ")}.`
        : "";
    const aiMessage = `Thank you for considering me for the role of ${interest.role} in ${interest.title}. After careful consideration of my experience and the project requirements, I would like to propose a counter offer of ₹${counterAmount || "[amount]"} ${counterRateType === "perday" ? "per day" : counterRateType === "perweek" ? "per week" : counterRateType === "permonth" ? "per month" : "for the total project"}.${requirementsText} I'm very excited about this opportunity and look forward to discussing this further.`;
    setCounterMessage(aiMessage);
  };

  return (
    <Card
      className={`border rounded-[24px] shadow-sm overflow-hidden transition-all hover:shadow-md group ${
        interest.status === "new"
          ? "border-zinc-300 bg-zinc-50"
          : "border-zinc-200 bg-white"
      }`}
    >
      <div className="p-6">
        {/* Main Content */}
        <div className="flex items-start gap-6">
          {/* Producer Photo */}
          <div className="relative">
            <img
              src={interest.productionLogo}
              alt={interest.producerCompany}
              className="w-16 h-16 rounded-2xl object-cover border border-zinc-200 shadow-sm flex-shrink-0"
            />
            {interest.verified && (
              <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1 rounded-full border-2 border-white">
                <Shield className="w-3 h-3 fill-white" />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 space-y-4">
            {/* Production & Producer Info */}
            <div>
              <h3
                className="font-bold text-zinc-900 text-xl mb-1 leading-tight"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                {interest.production}
              </h3>
              <div className="flex items-center gap-2 mb-2">
                <p className="text-sm text-zinc-500 font-medium">
                  <span className="font-bold text-zinc-900">
                    {interest.producer}
                  </span>
                  {" • "}
                  {interest.producerCompany}
                </p>
              </div>

              {/* Company Credibility */}
              <div className="flex items-center gap-4 text-xs font-medium text-zinc-400">
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-zinc-900 fill-zinc-900" />
                  <span className="text-zinc-900">
                    {interest.companyRating}
                  </span>
                  <span>({interest.companyReviews})</span>
                </div>
                <span>•</span>
                <span>Member since {interest.memberSince}</span>
              </div>
            </div>

            {/* Role Info Grid */}
            <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] uppercase font-bold text-zinc-400 mb-1">
                    Role Offered
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="font-bold text-zinc-900">
                      {interest.role}
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-zinc-100 text-zinc-600 text-[10px] px-2 py-0.5 rounded border border-zinc-200"
                    >
                      {interest.roleType}
                    </Badge>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-zinc-400 mb-1">
                    Production Type
                  </div>
                  <div className="font-bold text-zinc-900">
                    {interest.productionType}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <IndianRupee className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-zinc-400">
                      Pay
                    </div>
                    <div className="font-bold text-[rgb(21,22,21)]">
                      {interest.pay}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <MapPin className="w-4 h-4 text-zinc-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-[10px] uppercase font-bold text-zinc-400 mb-1">
                      Address
                    </div>
                    <div className="font-bold text-zinc-900 text-base leading-tight mb-0.5">
                      {interest.location.split(",")[0].trim()}
                    </div>
                    <div className="text-zinc-500 text-sm mb-2">
                      {interest.location.split(",").slice(1).join(",").trim()}
                    </div>
                    {interest.mapLink && (
                      <a
                        href={interest.mapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 transition-colors text-sm font-semibold inline-flex items-center gap-1"
                      >
                        View on Google Maps
                        <span className="text-lg leading-none">→</span>
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Calendar className="w-4 h-4 text-zinc-400" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-zinc-400">
                      Shoot Dates
                    </div>
                    <div className="font-bold text-zinc-700 text-sm">
                      {interest.shootDates}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Clock className="w-4 h-4 text-red-500" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-zinc-400">
                      Respond By
                    </div>
                    <div className="font-bold text-red-500 text-sm">
                      {interest.responseDeadline}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Calendar className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-zinc-400">
                      Audition Date
                    </div>
                    <div className="font-bold text-zinc-700 text-sm">
                      5 Feb 2026
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Clock className="w-4 h-4 text-red-500" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-zinc-400">
                      Respond By
                    </div>
                    <div className="font-bold text-red-500 text-sm">
                      3 Feb 2026
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Combined: Role Description, In-depth Role Details & Audition Details */}
            <div className="border border-zinc-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowRoleDesc(!showRoleDesc)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-all border border-gray-200 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-700 text-[16px]">
                    Role Description, In-depth Role Details & Audition Details
                  </span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-gray-500 transition-transform ${showRoleDesc ? "rotate-180" : ""}`}
                />
              </button>
              {showRoleDesc && (
                <div className="p-6 bg-white border-t border-zinc-200 space-y-8">
                  {/* Role Description Section */}
                  <div className="bg-zinc-50 rounded-lg p-5 border border-zinc-200">
                    <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
                      Role Description
                    </div>
                    <p className="text-zinc-900 leading-relaxed text-[14px]">
                      Aarav Malhotra is a 28-year-old ambitious lawyer
                      navigating the complexities of corporate law in Mumbai.
                      He&apos;s intellectually sharp, emotionally guarded, and
                      struggles with balancing his career aspirations with
                      personal relationships. The role requires strong dialogue
                      delivery, emotional depth, and the ability to portray
                      vulnerability beneath a confident exterior. Looking for an
                      actor who can embody metropolitan sophistication while
                      maintaining relatability.
                    </p>
                  </div>

                  {/* In-Depth Information Section */}
                  <div>
                    <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">
                      In-Depth Information
                    </div>

                    <div className="space-y-6 pl-4 border-l-2 border-zinc-200">
                      <div>
                        <div className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Character Arc / Journey
                        </div>
                        <p className="text-zinc-900 leading-relaxed text-[14px]">
                          Starts as a workaholic lawyer who prioritizes career
                          over everything. Through season 2, experiences a major
                          ethical dilemma that forces him to question his
                          values. Culminates in a powerful transformation where
                          he learns to balance ambition with empathy and
                          personal connections.
                        </p>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Relationship to Main Character
                        </div>
                        <p className="text-zinc-900 leading-relaxed text-[14px]">
                          Primary Lead Role - Central character around whom the
                          entire narrative revolves. Has key relationships with
                          Priya Sharma (love interest), mentor advocate Desai,
                          and antagonist Vikram Khanna.
                        </p>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Scenes & Episodes
                        </div>
                        <p className="text-zinc-900 leading-relaxed text-[14px]">
                          Present in 7 out of 8 episodes. Approximately 45-50
                          minutes screen time per episode.
                        </p>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Dialogue Amount
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="text-base text-zinc-900 text-[14px]">
                            Heavy (Monologues included)
                          </p>
                          <Badge className="bg-zinc-800 text-white text-xs px-3 py-1">
                            Script Available
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Audition Details Section */}
                  <div>
                    <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">
                      Audition Details
                    </div>

                    <div className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide mb-2">
                            Audition Type
                          </div>
                          <Badge className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1.5">
                            Self-Tape + In-Person Callback
                          </Badge>
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide mb-2">
                            Submissions Deadline
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-red-500" />
                            <span className="font-bold text-red-600 text-sm">
                              {interest.responseDeadline} • 11:59 PM
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Instructions
                        </div>
                        <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-200">
                          <ul className="text-sm text-zinc-700 space-y-2 list-disc list-inside">
                            <li>
                              Record two scenes from the provided script (Scene
                              7 & Scene 14)
                            </li>
                            <li>Maximum duration: 3-4 minutes total</li>
                            <li>
                              Use natural lighting, minimal background noise
                            </li>
                            <li>
                              Upload via casting portal or send to{" "}
                              <span className="font-semibold">
                                casting@dharmaproductions.in
                              </span>
                            </li>
                            <li>
                              Include slate with name, height, and age at the
                              beginning
                            </li>
                            <li>
                              Selected candidates will be invited for in-person
                              callback at Khar office
                            </li>
                          </ul>
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Script PDF
                        </div>
                        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 h-10 text-sm font-semibold shadow-sm transition-all">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Download Audition Scenes (PDF)
                        </Button>
                        <p className="text-xs text-zinc-500 mt-2">
                          From:{" "}
                          <span className="font-semibold text-zinc-700">
                            Dharma Productions Casting Team
                          </span>{" "}
                          • Scenes 7 & 14 • 4 pages
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Personal Message */}
            <div className="bg-blue-50 rounded-xl p-4 border-l-4 border-l-blue-600">
              <div className="text-xs font-bold text-zinc-900 mb-1 uppercase tracking-wide">
                Personal Message
              </div>
              <p className="text-sm text-zinc-600 italic leading-relaxed">
                &quot;{interest.message}&quot;
              </p>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
              <div className="text-xs font-medium text-zinc-400">
                Received {interest.receivedDate}
              </div>
              <div className="flex items-center gap-2">
                {/* View Production Button */}
                <Button
                  variant="outline"
                  onClick={() => onViewDetails && onViewDetails(interest)}
                  className="border-2 border-zinc-200 bg-white rounded-xl px-6 h-11 font-semibold text-sm text-zinc-700 hover:border-zinc-900 hover:bg-zinc-50 hover:text-zinc-900 transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Production
                </Button>

                {/* Respond Button */}
                <Button
                  variant="outline"
                  onClick={() => setShowResponsePanel(true)}
                  className="border-2 border-zinc-200 bg-white rounded-xl px-6 h-11 font-semibold text-sm text-zinc-700 hover:border-zinc-900 hover:bg-zinc-50 hover:text-zinc-900 transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Accept & Respond
                </Button>

                {/* Response Side Panel */}
                {showResponsePanel && (
                  <>
                    {/* Overlay */}
                    <div
                      className="fixed inset-0 bg-black/50 z-50 animate-in fade-in duration-200"
                      onClick={() => setShowResponsePanel(false)}
                    />

                    {/* Side Panel */}
                    <div className="fixed right-0 top-0 h-screen w-[900px] bg-white z-50 shadow-2xl animate-in slide-in-from-right duration-300">
                      <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="border-b border-zinc-200 px-8 py-6 relative">
                          <button
                            onClick={() => setShowResponsePanel(false)}
                            className="absolute top-6 right-6 p-2 rounded-lg hover:bg-zinc-100 transition-colors"
                          >
                            <X className="w-5 h-5 text-zinc-500" />
                          </button>
                          <h2 className="text-2xl font-bold text-zinc-900">
                            Respond to Interest
                          </h2>
                          <p className="text-sm text-zinc-500 mt-1">
                            {interest.production} • {interest.role}
                          </p>
                        </div>

                        {/* Main Content - Scrollable */}
                        <div className="flex-1 overflow-y-auto">
                          <div className="grid grid-cols-2 gap-6 p-8">
                            {/* Left Column - Casting Intelligence */}
                            <div className="space-y-6">
                              {/* Casting Intelligence Header */}
                              <div>
                                <h3 className="text-sm font-bold text-zinc-900 mb-4">
                                  Offer Details
                                </h3>

                                {/* Role & Production Info */}
                                <div className="bg-white border border-zinc-200 rounded-[14px] p-6 space-y-6">
                                  <div className="grid grid-cols-2 gap-8">
                                    {/* Left Column */}
                                    <div className="space-y-5">
                                      {/* Role Offered */}
                                      <div>
                                        <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mb-2">
                                          ROLE OFFERED
                                        </p>
                                        <div className="flex items-center gap-2">
                                          <h4 className="text-sm font-bold text-zinc-900">
                                            {interest.role}
                                          </h4>
                                          <Badge
                                            variant="outline"
                                            className="text-[10px] font-semibold text-zinc-600 border-zinc-300"
                                          >
                                            Lead
                                          </Badge>
                                        </div>
                                      </div>

                                      {/* Pay */}
                                      <div className="flex items-start gap-3">
                                        <IndianRupee className="w-4 h-4 text-emerald-600 mt-0.5" />
                                        <div>
                                          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                                            PAY
                                          </p>
                                          <p className="text-base font-bold text-zinc-900">
                                            {interest.pay}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Shoot Dates */}
                                      <div className="flex items-start gap-3">
                                        <Calendar className="w-4 h-4 text-zinc-400 mt-0.5" />
                                        <div>
                                          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                                            SHOOT DATES
                                          </p>
                                          <p className="text-sm font-bold text-zinc-900">
                                            {interest.duration}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Audition Date */}
                                      <div className="flex items-start gap-3">
                                        <Calendar className="w-4 h-4 text-blue-500 mt-0.5" />
                                        <div>
                                          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                                            AUDITION DATE
                                          </p>
                                          <p className="text-sm font-bold text-zinc-900">
                                            5 Feb 2026
                                          </p>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Right Column */}
                                    <div className="space-y-5">
                                      {/* Production Type */}
                                      <div>
                                        <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mb-2">
                                          PRODUCTION TYPE
                                        </p>
                                        <h4 className="text-sm font-bold text-zinc-900">
                                          {interest.type}
                                        </h4>
                                      </div>

                                      {/* Address */}
                                      <div className="flex items-start gap-3">
                                        <MapPin className="w-4 h-4 text-zinc-400 mt-0.5" />
                                        <div>
                                          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                                            ADDRESS
                                          </p>
                                          <p className="text-sm font-bold text-zinc-900">
                                            {interest.location}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Respond By - Shoot */}
                                      <div className="flex items-start gap-3">
                                        <Clock className="w-4 h-4 text-red-500 mt-0.5" />
                                        <div>
                                          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                                            RESPOND BY
                                          </p>
                                          <p className="text-sm font-bold text-red-600">
                                            Dec 24, 2024
                                          </p>
                                        </div>
                                      </div>

                                      {/* Respond By - Audition */}
                                      <div className="flex items-start gap-3">
                                        <Clock className="w-4 h-4 text-red-500 mt-0.5" />
                                        <div>
                                          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mb-1">
                                            RESPOND BY
                                          </p>
                                          <p className="text-sm font-bold text-red-600">
                                            3 Feb 2026
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Personal Message */}
                              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-[14px] p-5">
                                <h4 className="text-[10px] font-bold text-zinc-900 uppercase tracking-wide mb-3">
                                  PERSONAL MESSAGE
                                </h4>
                                <p className="text-xs text-zinc-700 leading-relaxed">
                                  {`"${interest.description}"`}
                                </p>
                              </div>
                            </div>

                            {/* Right Column - Financial Proposal */}
                            <div className="space-y-6">
                              <h3 className="text-sm font-bold text-zinc-900">
                                Financial Proposal
                              </h3>

                              <Tabs defaultValue="accept" className="w-full">
                                <TabsList className="grid w-full grid-cols-2 h-11 bg-zinc-100 rounded-[14px] p-1">
                                  <TabsTrigger
                                    value="accept"
                                    className="rounded-[10px] data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs font-semibold"
                                  >
                                    Accept Rate
                                  </TabsTrigger>
                                  <TabsTrigger
                                    value="counter"
                                    className="rounded-[10px] data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs font-semibold"
                                  >
                                    Counter Offer
                                  </TabsTrigger>
                                </TabsList>

                                {/* Accept Rate Tab */}
                                <TabsContent
                                  value="accept"
                                  className="space-y-5 mt-5"
                                >
                                  {/* Accept Header */}
                                  <div className="bg-emerald-50 border border-emerald-200 rounded-[14px] p-5">
                                    <div className="flex items-center gap-2 mb-2">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                      <h4 className="text-sm font-bold text-emerald-900">
                                        Accept Offered Rate
                                      </h4>
                                    </div>
                                    <p className="text-xs text-emerald-700">
                                      You agree to work at{" "}
                                      <span className="font-bold">
                                        {interest.pay}
                                      </span>
                                    </p>

                                    {/* Availability Status */}
                                    <div className="mt-4">
                                      <Label className="text-xs font-semibold text-emerald-900 mb-2.5 block">
                                        Availability Status
                                      </Label>
                                      <Select
                                        value={acceptAvailability}
                                        onValueChange={setAcceptAvailability}
                                      >
                                        <SelectTrigger className="rounded-[14px] border-emerald-300 bg-white h-10 shadow-sm text-xs">
                                          <div className="flex items-center gap-2">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                            <SelectValue />
                                          </div>
                                        </SelectTrigger>
                                        <SelectContent className="rounded-[14px]">
                                          <SelectItem value="available">
                                            Fully Available for Dates
                                          </SelectItem>
                                          <SelectItem value="partial">
                                            Partially Available
                                          </SelectItem>
                                          <SelectItem value="negotiable">
                                            Dates Negotiable
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    {/* Confirmation Button */}
                                    <Button className="w-full mt-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white rounded-[14px] font-semibold text-xs">
                                      <Check className="w-4 h-4 mr-2" />
                                      Acceptance Confirmed
                                    </Button>
                                  </div>

                                  {/* Success Message */}
                                  <div className="bg-emerald-50 border border-emerald-200 rounded-[14px] p-4 flex items-center gap-3">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <p className="text-xs text-emerald-900">
                                      <span className="font-bold">
                                        Acceptance Confirmed
                                      </span>{" "}
                                      - You&apos;ve agreed to accept this offer
                                    </p>
                                  </div>

                                  {/* Your Message */}
                                  <div>
                                    <div className="flex items-center justify-between mb-2.5">
                                      <Label className="text-xs font-bold text-zinc-900">
                                        Your Message
                                      </Label>
                                      <Button
                                        variant="ghost"
                                        onClick={generateAcceptAIMessage}
                                        className="h-auto p-0 text-blue-600 hover:text-blue-700 text-[10px] font-semibold flex items-center gap-1.5"
                                      >
                                        <Zap className="w-3.5 h-3.5" />
                                        Generate with AI
                                      </Button>
                                    </div>
                                    <Textarea
                                      value={acceptMessage}
                                      onChange={(e) =>
                                        setAcceptMessage(e.target.value)
                                      }
                                      placeholder="Type your response here... Be professional and concise."
                                      className="min-h-[100px] resize-none rounded-[14px] border-zinc-300 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 text-xs"
                                    />
                                  </div>

                                  {/* Attachments */}
                                  <div>
                                    <Label className="text-xs font-bold text-zinc-900 mb-2.5 block">
                                      Attachments
                                    </Label>
                                    <div className="grid grid-cols-2 gap-3 mb-3">
                                      <Button
                                        variant="outline"
                                        className="h-9 rounded-[14px] border-zinc-300 text-xs font-semibold hover:bg-zinc-50"
                                      >
                                        Upload Files
                                      </Button>
                                      <Button
                                        variant="outline"
                                        className="h-9 rounded-[14px] border-zinc-300 text-xs font-semibold hover:bg-zinc-50"
                                      >
                                        Provide Link
                                      </Button>
                                    </div>
                                    <Input
                                      value={acceptAttachmentLink}
                                      onChange={(e) =>
                                        setAcceptAttachmentLink(e.target.value)
                                      }
                                      placeholder="https://drive.google.com/... or https://dropbox.com/..."
                                      className="rounded-[14px] border-zinc-300 h-9 text-xs mb-2"
                                    />
                                    <p className="text-[10px] text-zinc-500">
                                      Share link to your portfolio, showreel, or
                                      audition video (Google Drive, Dropbox,
                                      YouTube, Vimeo, etc.)
                                    </p>
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="flex gap-3 pt-2">
                                    <Button
                                      variant="outline"
                                      onClick={() =>
                                        setShowResponsePanel(false)
                                      }
                                      className="flex-1 h-10 rounded-[14px] border-zinc-300 text-xs font-semibold hover:bg-zinc-50"
                                    >
                                      Cancel
                                    </Button>
                                    <Button className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-[14px] font-semibold text-xs">
                                      <Send className="w-3.5 h-3.5 mr-2" />
                                      Send Response
                                    </Button>
                                  </div>
                                </TabsContent>

                                {/* Counter Offer Tab */}
                                <TabsContent
                                  value="counter"
                                  className="space-y-5 mt-5"
                                >
                                  {/* Propose Your Rate */}
                                  <div className="bg-blue-50 border border-blue-200 rounded-[14px] p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                      <IndianRupee className="w-4 h-4 text-blue-600" />
                                      <h4 className="text-sm font-bold text-blue-900">
                                        Propose Your Rate
                                      </h4>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 mb-4">
                                      <div className="relative">
                                        <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                                        <Input
                                          type="number"
                                          value={counterAmount}
                                          onChange={(e) =>
                                            setCounterAmount(e.target.value)
                                          }
                                          placeholder="Your amount"
                                          className="pl-9 rounded-[14px] border-zinc-300 bg-white h-10 text-xs"
                                        />
                                      </div>
                                      <Select
                                        value={counterRateType}
                                        onValueChange={setCounterRateType}
                                      >
                                        <SelectTrigger className="rounded-[14px] border-zinc-300 bg-white h-10 text-xs">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-[14px]">
                                          <SelectItem value="perday">
                                            Per Day
                                          </SelectItem>
                                          <SelectItem value="perweek">
                                            Per Week
                                          </SelectItem>
                                          <SelectItem value="permonth">
                                            Per Month
                                          </SelectItem>
                                          <SelectItem value="total">
                                            Total Project
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    {/* Availability Status */}
                                    <div>
                                      <Label className="text-xs font-bold text-blue-900 mb-2.5 block">
                                        Availability Status
                                      </Label>
                                      <Select
                                        value={counterAvailability}
                                        onValueChange={setCounterAvailability}
                                      >
                                        <SelectTrigger className="rounded-[14px] border-blue-300 bg-white h-10 text-xs">
                                          <div className="flex items-center gap-2">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                            <SelectValue />
                                          </div>
                                        </SelectTrigger>
                                        <SelectContent className="rounded-[14px]">
                                          <SelectItem value="available">
                                            Fully Available for Dates
                                          </SelectItem>
                                          <SelectItem value="partial">
                                            Partially Available
                                          </SelectItem>
                                          <SelectItem value="negotiable">
                                            Dates Negotiable
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>

                                  {/* Additional Requirements */}
                                  <div>
                                    <Label className="text-xs font-bold text-blue-600 mb-2.5 block">
                                      Additional Requirements (Optional)
                                    </Label>

                                    <div className="flex gap-2 mb-4">
                                      <Input
                                        value={customRequirement}
                                        onChange={(e) =>
                                          setCustomRequirement(e.target.value)
                                        }
                                        onKeyDown={(e) =>
                                          e.key === "Enter" &&
                                          addCustomRequirement()
                                        }
                                        placeholder="+ Add custom requirement..."
                                        className="rounded-[14px] border-zinc-300 h-10 text-xs"
                                      />
                                      <Button
                                        onClick={addCustomRequirement}
                                        className="h-10 px-6 bg-zinc-900 hover:bg-zinc-800 text-white rounded-[14px] text-xs font-semibold"
                                      >
                                        Add
                                      </Button>
                                    </div>

                                    {/* Selected Requirements */}
                                    {selectedRequirements.length > 0 && (
                                      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-[14px]">
                                        <p className="text-[10px] font-bold text-blue-900 uppercase tracking-wide mb-2">
                                          SELECTED REQUIREMENTS
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                          {selectedRequirements.map(
                                            (req, idx) => (
                                              <Badge
                                                key={idx}
                                                className="text-xs font-medium text-blue-900 bg-blue-100 border-blue-300 hover:bg-blue-200 cursor-pointer"
                                                onClick={() =>
                                                  toggleRequirement(req)
                                                }
                                              >
                                                {req}
                                                <X className="w-3 h-3 ml-1.5" />
                                              </Badge>
                                            ),
                                          )}
                                        </div>
                                      </div>
                                    )}

                                    {/* Personal Staff */}
                                    <div className="mb-4">
                                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">
                                        PERSONAL STAFF
                                      </p>
                                      <div className="flex flex-wrap gap-2">
                                        {personalStaffOptions.map((staff) => (
                                          <Badge
                                            key={staff}
                                            variant="outline"
                                            onClick={() =>
                                              toggleRequirement(staff)
                                            }
                                            className={`text-xs font-medium cursor-pointer transition-all ${
                                              selectedRequirements.includes(
                                                staff,
                                              )
                                                ? "bg-blue-100 text-blue-900 border-blue-300"
                                                : "text-zinc-700 border-zinc-300 bg-white hover:bg-zinc-50"
                                            }`}
                                          >
                                            {selectedRequirements.includes(
                                              staff,
                                            )
                                              ? "✓ "
                                              : "+ "}
                                            {staff}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Facilities & Logistics */}
                                    <div>
                                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">
                                        FACILITIES & LOGISTICS
                                      </p>
                                      <div className="flex flex-wrap gap-2">
                                        {facilitiesOptions.map((facility) => (
                                          <Badge
                                            key={facility}
                                            variant="outline"
                                            onClick={() =>
                                              toggleRequirement(facility)
                                            }
                                            className={`text-xs font-medium cursor-pointer transition-all ${
                                              selectedRequirements.includes(
                                                facility,
                                              )
                                                ? "bg-blue-100 text-blue-900 border-blue-300"
                                                : "text-zinc-700 border-zinc-300 bg-white hover:bg-zinc-50"
                                            }`}
                                          >
                                            {selectedRequirements.includes(
                                              facility,
                                            )
                                              ? "✓ "
                                              : "+ "}
                                            {facility}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Counter Offer Selected Notice */}
                                  <div className="bg-blue-50 border border-blue-200 rounded-[14px] p-4 flex items-start gap-3">
                                    <IndianRupee className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                    <p className="text-xs text-blue-900">
                                      <span className="font-bold">
                                        Counter Offer Selected
                                      </span>{" "}
                                      {`- "You're proposing"`}
                                      {counterAmount &&
                                        ` ₹${counterAmount} ${
                                          counterRateType === "perday"
                                            ? "per day"
                                            : counterRateType === "perweek"
                                              ? "per week"
                                              : counterRateType === "permonth"
                                                ? "per month"
                                                : "total"
                                        }`}
                                      {selectedRequirements.length > 0 &&
                                        ` with ${selectedRequirements.length} additional requirement${
                                          selectedRequirements.length > 1
                                            ? "s"
                                            : ""
                                        }`}
                                    </p>
                                  </div>

                                  {/* Your Message */}
                                  <div>
                                    <div className="flex items-center justify-between mb-2.5">
                                      <Label className="text-xs font-bold text-zinc-900">
                                        Your Message
                                      </Label>
                                      <Button
                                        variant="ghost"
                                        onClick={generateCounterAIMessage}
                                        className="h-auto p-0 text-blue-600 hover:text-blue-700 text-[10px] font-semibold flex items-center gap-1.5"
                                      >
                                        <Zap className="w-3.5 h-3.5" />
                                        Generate with AI
                                      </Button>
                                    </div>
                                    <Textarea
                                      value={counterMessage}
                                      onChange={(e) =>
                                        setCounterMessage(e.target.value)
                                      }
                                      placeholder="Type your response here... Be professional and concise."
                                      className="min-h-[100px] resize-none rounded-[14px] border-zinc-300 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 text-xs"
                                    />
                                  </div>

                                  {/* Attachments */}
                                  <div>
                                    <Label className="text-xs font-bold text-zinc-900 mb-2.5 block">
                                      Attachments
                                    </Label>
                                    <div className="grid grid-cols-2 gap-3 mb-3">
                                      <Button
                                        variant="outline"
                                        className="h-9 rounded-[14px] border-zinc-300 text-xs font-semibold hover:bg-zinc-50"
                                      >
                                        Upload Files
                                      </Button>
                                      <Button
                                        variant="outline"
                                        className="h-9 rounded-[14px] border-zinc-300 text-xs font-semibold hover:bg-zinc-50"
                                      >
                                        Provide Link
                                      </Button>
                                    </div>
                                    <Input
                                      value={counterAttachmentLink}
                                      onChange={(e) =>
                                        setCounterAttachmentLink(e.target.value)
                                      }
                                      placeholder="https://drive.google.com/... or https://dropbox.com/..."
                                      className="rounded-[14px] border-zinc-300 h-9 text-xs mb-2"
                                    />
                                    <p className="text-[10px] text-zinc-500">
                                      Share link to your portfolio, showreel, or
                                      audition video (Google Drive, Dropbox,
                                      YouTube, Vimeo, etc.)
                                    </p>
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="flex gap-3 pt-2">
                                    <Button
                                      variant="outline"
                                      onClick={() =>
                                        setShowResponsePanel(false)
                                      }
                                      className="flex-1 h-10 rounded-[14px] border-zinc-300 text-xs font-semibold hover:bg-zinc-50"
                                    >
                                      Cancel
                                    </Button>
                                    <Button className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-[14px] font-semibold text-xs">
                                      <Send className="w-3.5 h-3.5 mr-2" />
                                      Send Counter Offer
                                    </Button>
                                  </div>
                                </TabsContent>
                              </Tabs>
                            </div>
                          </div>
                        </div>

                        {/* Footer - Fixed Bottom */}
                        <div className="border-t border-zinc-200 px-8 py-5 bg-white">
                          <div className="flex gap-3">
                            <Button
                              variant="outline"
                              onClick={() => setShowResponsePanel(false)}
                              className="flex-1 h-12 rounded-[14px] border-2 border-zinc-300 font-semibold text-zinc-700 hover:bg-zinc-50"
                            >
                              Cancel
                            </Button>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button className="flex-1 h-12 rounded-[14px] bg-zinc-900 hover:bg-zinc-800 text-white font-semibold shadow-md">
                                  <Send className="w-4 h-4 mr-2" />
                                  Send Response
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                  <DialogTitle className="flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                    Response Sent
                                  </DialogTitle>
                                  <DialogDescription className="pt-2">
                                    Your response has been successfully sent to
                                    the casting director. Good luck!
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="flex justify-end pt-2">
                                  <Button
                                    className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-lg"
                                    onClick={() => setShowResponsePanel(false)}
                                  >
                                    Done
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Dismiss/Not Interested Dialog */}
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-xl h-11 px-4 transition-all duration-200 hover:scale-105 border border-transparent hover:border-red-200 font-semibold text-sm"
                    >
                      <X className="w-4 h-4 mr-1.5" />
                      Reject
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-xl font-bold text-zinc-900">
                        Not Interested?
                      </DialogTitle>
                      <DialogDescription className="text-zinc-600">
                        This will remove &quot;{interest.production}&quot; from
                        your interested list and notify the production.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label className="text-sm font-semibold text-zinc-700 mb-2 block">
                          Reason (Optional)
                        </Label>
                        <Select>
                          <SelectTrigger className="rounded-xl border-zinc-200 h-11">
                            <SelectValue placeholder="Select a reason..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="scheduling">
                              Scheduling Conflict
                            </SelectItem>
                            <SelectItem value="not-fit">
                              Not the Right Fit
                            </SelectItem>
                            <SelectItem value="compensation">
                              Compensation Concerns
                            </SelectItem>
                            <SelectItem value="location">
                              Location Issues
                            </SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                            <SelectItem value="schedule-conflict">
                              Schedule Conflict
                            </SelectItem>
                            <SelectItem value="rate-low">
                              Rate Too Low
                            </SelectItem>
                            <SelectItem value="role-not-suitable">
                              Role Not Suitable
                            </SelectItem>
                            <SelectItem value="other-reason">
                              Other Reason
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label className="text-sm font-semibold text-zinc-700">
                            Your Message
                          </Label>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-auto p-0 text-blue-600 hover:text-blue-700 hover:bg-transparent font-semibold text-sm flex items-center gap-1.5"
                          >
                            <Zap className="w-4 h-4" />
                            Generate with AI
                          </Button>
                        </div>
                        <Textarea
                          placeholder="Type your response here... Be professional and concise."
                          className="min-h-[120px] resize-none rounded-xl border-zinc-200 focus:border-zinc-900 focus:ring-zinc-900 text-sm bg-zinc-50"
                        />
                      </div>

                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-amber-900 mb-1">
                            This action cannot be undone
                          </p>
                          <p className="text-xs text-amber-700">
                            The production will be notified of your decision.
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            className="flex-1 h-11 rounded-xl border-2 border-zinc-200 font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            Keep It
                          </Button>
                        </DialogTrigger>
                        <Button
                          className="flex-1 h-11 rounded-xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                          onClick={() => onDismiss && onDismiss(interest.id)}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Not Interested
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
