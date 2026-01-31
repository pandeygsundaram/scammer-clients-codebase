"use client";

import { useState } from "react";
import { Card } from "../../../ui/card";
import { Button } from "../../../ui/button";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import { Textarea } from "../../../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../ui/select";
import {
  Briefcase,
  Plus,
  Star,
  Trash2,
  Edit,
  Award,
  X,
  Search,
  Badge,
  ExternalLink,
  Camera,
} from "lucide-react";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "../../../ui/popover";

import { Separator } from "../../../ui/seperator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/cast-crew/ui/dialog";

interface CrewProject {
  id: string;
  title: string;
  role: string;
  department: string;
  projectType: string;
  year: string;
  director: string;
  productionHouse: string;
  platform: string;
  responsibilities: string;
  achievements: string;
  featured: boolean;
}

export function CrewProjects() {
  const [isOpen, setIsOpen] = useState(false);
  const [projects, setProjects] = useState([
    {
      id: 1,
      title: "The Silent Echo",
      type: "Mixing & Master • Studio Rental",
      image:
        "https://images.unsplash.com/photo-1727451139462-cd34008cd50b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb29keSUyMGZpbG0lMjBzZXQlMjBwcm9kdWN0aW9uJTIwbW92aWUlMjBjYW1lcmF8ZW58MXx8fHwxNzY5MzM2MjIyfDA&ixlib=rb-4.1.0&q=80&w=1080",
      status: "PRODUCTION",
      prodId: "#PROD-892",
      director: "Jenkins Productions",
      dates: "October",
      year: "2023",
      location: "London, UK",
      budget: "$12.5M",
      avatars: [1, 5],
      extraAvatars: 12,
      badgeText: "Equipment Rented",
      badgeColor: "emerald",
    },
    {
      id: 2,
      title: "Cyber Runner 2099",
      type: "Equipment Rental • Camera Package",
      image:
        "https://images.unsplash.com/photo-1612180767923-91c5b42d84dd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmdXR1cmlzdGljJTIwc2NpLWZpJTIwZmlsbSUyMHNldCUyMGdyZWVuJTIwc2NyZWVuJTIwc3R1ZGlvfGVufDF8fHx8MTc2OTMzNjIyMnww&ixlib=rb-4.1.0&q=80&w=1080",
      status: "PRE-PRODUCTION",
      prodId: "#PROD-905",
      director: "Miller Studios",
      dates: "January",
      year: "2022",
      location: "Studio 5, Berlin",
      budget: "$45M",
      avatars: [3, 8],
      extraAvatars: 45,
      badgeText: "Crew Supplied",
      badgeColor: "blue",
    },
    {
      id: 3,
      title: "Sunset Blvd Remake",
      type: "Post-Production • Editing",
      image:
        "https://images.unsplash.com/photo-1584445743187-cd8ba040349a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwZmlsbSUyMHByb2R1Y3Rpb24lMjBzZXQlMjAxOTUwcyUyMHN0eWxlfGVufDF8fHx8MTc2OTMzNjIyM3ww&ixlib=rb-4.1.0&q=80&w=1080",
      status: "POST-PRODUCTION",
      prodId: "#PROD-850",
      director: "Fuqua Films",
      dates: "August",
      year: "2025",
      location: "Los Angeles, CA",
      budget: "$5M",
      avatars: [12],
      extraAvatars: 8,
      badgeText: "Full Service",
      badgeColor: "purple",
    },
    {
      id: 4,
      title: "Mountain Peak",
      type: "Studio Rental • Green Screen",
      image:
        "https://images.unsplash.com/photo-1646581764147-79362b92cf42?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N1bWVudGFyeSUyMGZpbG0lMjBjcmV3JTIwb3V0ZG9vciUyMG1vdW50YWlucyUyMGNhbWVyYXxlbnwxfHx8fDE3NjkzMzYyMjN8MA&ixlib=rb-4.1.0&q=80&w=1080",
      status: "FILMING",
      prodId: "#PROD-910",
      director: "Ross Media Group",
      dates: "September",
      year: "2021",
      location: "Alps, France",
      budget: "$2.2M",
      avatars: [25, 33],
      extraAvatars: 5,
      badgeText: "Logistics Only",
      badgeColor: "orange",
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProject, setEditingProject] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    role: "",
    department: "Camera",
    projectType: "Feature Film",
    year: "",
    director: "",
    productionHouse: "",
    platform: "",
    responsibilities: "",
    achievements: "",
    featured: false,
  });

  const resetForm = () => {
    setFormData({
      title: "",
      role: "",
      department: "Camera",
      projectType: "Feature Film",
      year: "",
      director: "",
      productionHouse: "",
      platform: "",
      responsibilities: "",
      achievements: "",
      featured: false,
    });
    setShowAddForm(false);
    setEditingProject(null);
  };

  const handleAddProject = () => {
    const newProject: any = {
      id: Date.now().toString(),
      ...formData,
    };
    setProjects([newProject, ...projects]);
    resetForm();
  };

  // const handleUpdateProject = () => {
  //   if (editingProject) {
  //     setProjects(
  //       projects.map((p) =>
  //         p.id === editingProject ? { ...p, ...formData } : p,
  //       ),
  //     );
  //     resetForm();
  //   }
  // };

  const handleEditProject = (project: CrewProject) => {
    setFormData({
      title: project.title,
      role: project.role,
      department: project.department,
      projectType: project.projectType,
      year: project.year,
      director: project.director,
      productionHouse: project.productionHouse,
      platform: project.platform,
      responsibilities: project.responsibilities,
      achievements: project.achievements,
      featured: project.featured,
    });
    setEditingProject(project.id);
    setShowAddForm(true);
  };

  // const handleDeleteProject = (id: string) => {
  //   setProjects(projects.filter((p) => p.id !== id));
  // };

  // const toggleFeatured = (id: string) => {
  //   setProjects(
  //     projects.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)),
  //   );
  // };

  return (
    <div className="grid grid-cols-1 gap-6">
      <Card className="shadow-sm min-w-full border-zinc-200 rounded-xl">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="space-y-1">
            <CardTitle>Active Productions</CardTitle>
            <CardDescription>
              Manage and track the films currently serviced by the agency.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative group">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors" />
              <Input
                placeholder="Search projects..."
                className="pl-9 w-[200px] h-9 bg-zinc-50/50 border-zinc-200 focus:bg-white transition-colors text-sm"
              />
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 gap-2 text-zinc-600 bg-white border-zinc-200 shadow-sm hover:bg-zinc-50"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5"
                  >
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                  </svg>{" "}
                  Filter
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[280px] p-0" align="end">
                <div className="p-4 border-b border-zinc-100 pb-3">
                  <h4 className="font-semibold text-sm">Filter Projects</h4>
                </div>
                <div className="p-3 space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-zinc-500">
                      Status
                    </Label>
                    <Select defaultValue="all">
                      <SelectTrigger className="h-8 w-full text-xs">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="development">Development</SelectItem>
                        <SelectItem value="pre-production">
                          Pre-Production
                        </SelectItem>
                        <SelectItem value="production">Production</SelectItem>
                        <SelectItem value="post-production">
                          Post-Production
                        </SelectItem>
                        <SelectItem value="released">Released</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-zinc-500">
                      Year
                    </Label>
                    <Select defaultValue="all">
                      <SelectTrigger className="h-8 w-full text-xs">
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Years</SelectItem>
                        <SelectItem value="2026">2026</SelectItem>
                        <SelectItem value="2025">2025</SelectItem>
                        <SelectItem value="2024">2024</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="p-3 bg-zinc-50/50 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2 text-zinc-500 hover:text-zinc-900"
                  >
                    Reset
                  </Button>
                  <Button
                    size="sm"
                    className="h-7 text-xs bg-[#007FFF] hover:bg-[#0066CC] px-3"
                  >
                    Apply
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            <div className="w-px h-6 bg-zinc-200 mx-1" />
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white gap-1.5 shadow-sm px-4"
                >
                  <Plus className="h-4 w-4" /> New Project
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Add New Production</DialogTitle>
                  <DialogDescription>
                    Enter the details for the new film or project.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddProject} className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Project Title</Label>
                      <Input
                        id="title"
                        name="title"
                        placeholder="e.g. The Matrix 5"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Production Month & Year</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Select name="month">
                          <SelectTrigger>
                            <SelectValue placeholder="Month" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="January">January</SelectItem>
                            <SelectItem value="February">February</SelectItem>
                            <SelectItem value="March">March</SelectItem>
                            <SelectItem value="April">April</SelectItem>
                            <SelectItem value="May">May</SelectItem>
                            <SelectItem value="June">June</SelectItem>
                            <SelectItem value="July">July</SelectItem>
                            <SelectItem value="August">August</SelectItem>
                            <SelectItem value="September">September</SelectItem>
                            <SelectItem value="October">October</SelectItem>
                            <SelectItem value="November">November</SelectItem>
                            <SelectItem value="December">December</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input name="year" placeholder="Year" required />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="role">Role</Label>
                      <Input
                        id="role"
                        name="role"
                        placeholder="e.g. Owner"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="categories">Categories</Label>
                      <Input
                        id="categories"
                        name="categories"
                        placeholder="e.g. Camera Rental"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="director">Production House</Label>
                    <Input
                      id="director"
                      name="director"
                      placeholder="e.g. Warner Bros."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select name="status" defaultValue="pre-production">
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="development">
                            Development
                          </SelectItem>
                          <SelectItem value="pre-production">
                            Pre-Production
                          </SelectItem>
                          <SelectItem value="production">Production</SelectItem>
                          <SelectItem value="post-production">
                            Post-Production
                          </SelectItem>
                          <SelectItem value="released">Released</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="movieLink">Movie Link</Label>
                      <Input
                        id="movieLink"
                        name="movieLink"
                        placeholder="e.g. https://imdb.com/..."
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Movie Poster</Label>
                    <div className="flex items-center justify-center w-full">
                      <label
                        htmlFor="image"
                        className="group flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer border-zinc-200 bg-zinc-50/30 hover:bg-zinc-50 hover:border-zinc-400 transition-all duration-300"
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-zinc-500 group-hover:scale-105 transition-transform duration-300">
                          <div className="p-3 mb-3 rounded-full bg-zinc-100 group-hover:bg-zinc-200 transition-colors">
                            <Camera className="w-6 h-6 text-zinc-400 group-hover:text-zinc-600" />
                          </div>
                          <p className="text-sm font-medium text-zinc-700">
                            Click to upload poster
                          </p>
                          <p className="text-[11px] text-zinc-400 mt-1">
                            SVG, PNG, JPG (Vertical)
                          </p>
                        </div>
                        <Input
                          id="image"
                          name="image"
                          type="file"
                          accept="image/*"
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <DialogFooter className="pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-[#007FFF] hover:bg-[#0066CC] text-white"
                    >
                      Create Project
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <Separator />
        <CardContent>
          <div className="flex flex-col gap-4 mt-6">
            {projects.map((project) => (
              <div
                key={project.id}
                className="group flex items-center p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm hover:shadow-md transition-all"
              >
                {/* Year Section */}
                <div className="flex flex-col min-w-[80px] pr-6 border-r border-zinc-100">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-0.5">
                    {project.dates || "October"}
                  </span>
                  <span className="text-2xl font-bold text-zinc-900 leading-none">
                    {project.year}
                  </span>
                </div>

                {/* Info Section */}
                <div className="flex-1 px-6">
                  <h3 className="text-lg font-bold text-zinc-900 mb-1 group-hover:text-[#007FFF] transition-colors">
                    {project.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-sm text-zinc-500 font-medium">
                      {project.type}
                    </p>
                    {/* <div className="flex items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        className="bg-zinc-100 text-zinc-900 border-zinc-200 hover:bg-zinc-200 gap-1.5 px-2.5 py-0.5 h-auto rounded-full shadow-sm transition-all"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-3 h-3 fill-zinc-300 text-zinc-700"
                        >
                          <circle cx="12" cy="8" r="7" />
                          <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                        </svg>
                        <span className="text-[12px] font-bold tracking-tight font-normal">
                          National Film Award
                        </span>
                      </Badge>
                    </div> */}
                  </div>
                </div>

                {/* Meta Section */}
                <div className="flex items-center mr-6">
                  <div className="text-right flex flex-col items-end">
                    <span className="block text-sm font-bold text-zinc-900 leading-tight">
                      {project.director}
                    </span>
                    <span className="block text-[10px] text-zinc-400 font-medium uppercase tracking-wide mt-1">
                      {project.status}
                    </span>

                    <button className="flex items-center gap-1.5 mt-1.5 text-xs font-medium text-[#007FFF] hover:text-[#0066CC] transition-colors group/link">
                      <span>Watch</span>
                      <ExternalLink className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5" />
                    </button>
                  </div>
                </div>

                {/* Image Section */}
                <div className="h-16 w-24 shrink-0 rounded-lg overflow-hidden border border-zinc-100 shadow-sm relative">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
