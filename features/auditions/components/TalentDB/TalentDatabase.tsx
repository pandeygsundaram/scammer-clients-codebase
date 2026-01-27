"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store"; // Adjust path as needed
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
import { TalentProfile } from "../../lib/utils/types";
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
  Loader,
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

// TODO: Import Redux actions for talent management once talentSlice is created
// import { fetchTalents, setTalentFilters } from "../redux/talentSlice";
// const dispatch = useAppDispatch();
// const { talents, loading, error, filters } = useAppSelector(state => state.talent);

export default function TalentDatabase() {
  // TODO: Replace with Redux integration:
  // const dispatch = useAppDispatch();
  // const { talents, loading, error, filters, setFilters } = useAppSelector(
  //   (state) => state.talent
  // );

  // For now, using local state with TODO for API integration
  const [talents, setTalents] = useState<TalentProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterDepartment, setFilterDepartment] = useState<string>("all");
  const [selectedTalent, setSelectedTalent] = useState<TalentProfile | null>(
    null,
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // TODO: Implement talent data fetching from API
  // useEffect(() => {
  //   dispatch(fetchTalents()).catch((err) => {
  //     setError("Failed to load talents: " + err.message);
  //   });
  // }, [dispatch]);

  // TODO: Fetch talents from API using:
  // import { TalentActionHandler } from "../lib/actions";
  // const result = await TalentActionHandler.fetchAllTalents(filters);
  // if (result.success) {
  //   setTalents(result.data.results);
  // }

  const filteredTalents = talents.filter((talent) => {
    const matchesSearch =
      talent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      talent.skills.some((skill) =>
        skill.toLowerCase().includes(searchTerm.toLowerCase()),
      );

    const matchesType = filterType === "all" || talent.type === filterType;
    const matchesDepartment =
      filterDepartment === "all" || talent.department === filterDepartment;

    return matchesSearch && matchesType && matchesDepartment;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2>Talent Database</h2>
          <p className="text-muted-foreground mt-1">
            Browse and manage all cast and crew profiles
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Export List</Button>
          <Button>Add New Talent</Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Cast">Cast</SelectItem>
                <SelectItem value="Crew">Crew</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filterDepartment}
              onValueChange={setFilterDepartment}
            >
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="Acting">Acting</SelectItem>
                <SelectItem value="Direction">Direction</SelectItem>
                <SelectItem value="Cinematography">Cinematography</SelectItem>
                <SelectItem value="Production">Production</SelectItem>
                <SelectItem value="Costume">Costume</SelectItem>
                <SelectItem value="Makeup">Makeup</SelectItem>
                <SelectItem value="Sound">Sound</SelectItem>
                <SelectItem value="Editing">Editing</SelectItem>
              </SelectContent>
            </Select>
            <Tabs
              value={viewMode}
              onValueChange={(v) => setViewMode(v as "grid" | "list")}
            >
              <TabsList>
                <TabsTrigger value="grid">Grid</TabsTrigger>
                <TabsTrigger value="list">List</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Talent</CardDescription>
            <CardTitle className="text-3xl">{talents.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Cast Members</CardDescription>
            <CardTitle className="text-3xl">
              {talents.filter((t) => t.type === "Cast").length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Crew Members</CardDescription>
            <CardTitle className="text-3xl">
              {talents.filter((t) => t.type === "Crew").length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Avg. Rating</CardDescription>
            <CardTitle className="text-3xl">
              {talents.length > 0
                ? (
                    talents.reduce((sum, t) => sum + t.rating, 0) /
                    talents.length
                  ).toFixed(1)
                : 0}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Talent Grid/List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTalents.map((talent) => (
            <Card
              key={talent.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setSelectedTalent(talent)}
            >
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={talent.photo} />
                    <AvatarFallback>
                      {talent.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate">
                      {talent.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      <span className="inline-flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {talent.type}
                        </Badge>
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs">{talent.rating}</span>
                        </span>
                      </span>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm space-y-2">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Briefcase className="w-4 h-4" />
                    <span>{talent.department}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{talent.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Award className="w-4 h-4" />
                    <span>{talent.experience} experience</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {talent.skills.slice(0, 3).map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {talent.skills.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{talent.skills.length - 3}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {filteredTalents.map((talent) => (
                <div
                  key={talent.id}
                  className="p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => setSelectedTalent(talent)}
                >
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={talent.photo} />
                      <AvatarFallback>
                        {talent.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4>{talent.name}</h4>
                        <Badge variant="outline" className="text-xs">
                          {talent.type}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {talent.department} • {talent.location}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <div className="text-muted-foreground">Experience</div>
                        <div className="font-medium">{talent.experience}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-muted-foreground">
                          Applications
                        </div>
                        <div className="font-medium">
                          {talent.totalApplications}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-muted-foreground">Selected</div>
                        <div className="font-medium">
                          {talent.selectedCount}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{talent.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Talent Detail Sheet */}
      {selectedTalent && (
        <Sheet
          open={!!selectedTalent}
          onOpenChange={() => setSelectedTalent(null)}
        >
          <SheetContent
            side="right"
            className="w-[90vw] sm:max-w-3xl overflow-y-auto p-0"
          >
            <SheetHeader className="p-6 border-b">
              <div className="flex items-start gap-6">
                <Avatar className="w-24 h-24">
                  <AvatarImage src={selectedTalent.photo} />
                  <AvatarFallback className="text-2xl">
                    {selectedTalent.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <SheetTitle className="text-2xl">
                        {selectedTalent.name}
                      </SheetTitle>
                      <SheetDescription className="mt-2">
                        <span className="inline-flex items-center gap-2">
                          <Badge>{selectedTalent.type}</Badge>
                          <Badge variant="outline">
                            {selectedTalent.department}
                          </Badge>
                        </span>
                      </SheetDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-xl font-medium">
                        {selectedTalent.rating}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </SheetHeader>
            <div className="p-6">
              <Accordion
                type="multiple"
                defaultValue={["professional", "logistics", "skills"]}
                className="space-y-4"
              >
                {/* Section 1: Professional Details */}
                <AccordionItem
                  value="professional"
                  className="border rounded-lg px-4 shadow-sm"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-primary/80" />
                      <span className="text-base font-semibold">
                        Professional Overview
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg">
                      <div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                          Union
                        </div>
                        <div className="font-medium">
                          {selectedTalent.unionMembership?.length
                            ? selectedTalent.unionMembership.join(", ")
                            : "None"}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                          Daily Rate
                        </div>
                        <div className="font-medium">
                          {selectedTalent.dailyRate || "Negotiable"}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                          Location
                        </div>
                        <div
                          className="font-medium truncate"
                          title={selectedTalent.location}
                        >
                          {selectedTalent.location}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                          Experience
                        </div>
                        <div className="font-medium">
                          {selectedTalent.experience}
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Section 2: Physical Attributes (Cast Only) */}
                {selectedTalent.type === "Cast" && (
                  <AccordionItem
                    value="physical"
                    className="border rounded-lg px-4 shadow-sm"
                  >
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <UserCog className="w-5 h-5 text-primary/80" />
                        <span className="text-base font-semibold">
                          Physical Attributes
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-4">
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm border p-4 rounded-lg bg-background">
                        <div>
                          <span className="text-muted-foreground block text-xs">
                            Height
                          </span>
                          <span className="font-medium">
                            {selectedTalent.height || "N/A"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-xs">
                            Weight
                          </span>
                          <span className="font-medium">
                            {selectedTalent.weight || "N/A"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-xs">
                            Eye Color
                          </span>
                          <span className="font-medium">
                            {selectedTalent.eyeColor || "N/A"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-xs">
                            Hair Color
                          </span>
                          <span className="font-medium">
                            {selectedTalent.hairColor || "N/A"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-xs">
                            Complexion
                          </span>
                          <span className="font-medium">
                            {selectedTalent.complexion || "N/A"}
                          </span>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )}

                {/* Section 3: Logistics & Preferences */}
                <AccordionItem
                  value="logistics"
                  className="border rounded-lg px-4 shadow-sm"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-primary/80" />
                      <span className="text-base font-semibold">
                        Logistics & Preferences
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-4">
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2 border p-3 rounded bg-background">
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${selectedTalent.passportValid ? "bg-green-500" : "bg-gray-300"}`}
                        />
                        <span className="font-medium">Valid Passport</span>
                      </div>
                      <div className="flex items-center gap-2 border p-3 rounded bg-background">
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${selectedTalent.willingToTravel ? "bg-green-500" : "bg-gray-300"}`}
                        />
                        <span className="font-medium">Willing to Travel</span>
                      </div>
                      <div className="col-span-2 border p-3 rounded bg-background">
                        <span className="text-muted-foreground mr-2">
                          Dietary Preferences:
                        </span>
                        <span className="font-medium">
                          {selectedTalent.dietaryPreference || "Any"}
                        </span>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Section 4: Skills & Languages */}
                <AccordionItem
                  value="skills"
                  className="border rounded-lg px-4 shadow-sm"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-primary/80" />
                      <span className="text-base font-semibold">
                        Skills & Languages
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-4">
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                          Technical Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedTalent.skills.map((skill) => (
                            <Badge key={skill} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                          Languages Spoken
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedTalent.languages?.map((lang) => (
                            <Badge
                              key={lang}
                              variant="outline"
                              className="border-blue-200 text-blue-700 bg-blue-50"
                            >
                              {lang}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Section 5: Contact & Socials */}
                <AccordionItem
                  value="contact"
                  className="border rounded-lg px-4 shadow-sm"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Mail className="w-5 h-5 text-primary/80" />
                      <span className="text-base font-semibold">
                        Contact Information
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-muted/30 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <a
                          href={`mailto:${selectedTalent.email}`}
                          className="text-blue-600 hover:underline"
                        >
                          {selectedTalent.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{selectedTalent.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>{selectedTalent.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span>
                          Age: {selectedTalent.age} ({selectedTalent.gender})
                        </span>
                      </div>
                    </div>
                    {selectedTalent.portfolioLink && (
                      <div className="mt-4 pt-4 border-t">
                        <a
                          href={selectedTalent.portfolioLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:underline"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View Portfolio Website
                        </a>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Section 6: Statistics */}
                <AccordionItem
                  value="stats"
                  className="border rounded-lg px-4 shadow-sm"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-primary/80" />
                      <span className="text-base font-semibold">
                        Performance Statistics
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 text-center border rounded bg-background">
                        <div className="text-2xl font-medium">
                          {selectedTalent.totalApplications}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Applications
                        </div>
                      </div>
                      <div className="p-4 text-center border rounded bg-background">
                        <div className="text-2xl font-medium">
                          {selectedTalent.selectedCount}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Selections
                        </div>
                      </div>
                      <div className="p-4 text-center border rounded bg-background">
                        <div className="text-2xl font-medium">
                          {selectedTalent.totalApplications > 0
                            ? (
                                (selectedTalent.selectedCount /
                                  selectedTalent.totalApplications) *
                                100
                              ).toFixed(0)
                            : 0}
                          %
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Success Rate
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {/* Actions Footer */}
              <div className="flex gap-3 pt-6 mt-2">
                <Button className="flex-1">
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Talent
                </Button>
                <Button variant="outline" className="flex-1">
                  View Full Profile
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSelectedTalent(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
