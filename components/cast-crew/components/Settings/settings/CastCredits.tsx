import { useState } from "react";
import { Card } from "../../../ui/card";
import { Button } from "../../../ui/button";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../ui/select";
import {
  Film,
  Tv,
  Video,
  Mic2,
  Plus,
  ExternalLink,
  Eye,
  Calendar,
  Trash2,
  Edit2,
  Image as ImageIcon,
  Info,
  X,
  LayoutGrid,
  List,
  Star,
  MapPin,
  CheckCircle2,
} from "lucide-react";

interface Credit {
  id: string;
  category:
    | "Film"
    | "Television"
    | "Theater"
    | "Short Film"
    | "Commercial"
    | "Web Series";
  title: string;
  role: string;
  roleType?: string;
  characterName?: string;
  production: string;
  year: string;
  month: string;
  link?: string;
  views?: string;
  posterUrl?: string;
  description?: string;
}

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

export function CastCredits() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [credits, setCredits] = useState<Credit[]>([
    {
      id: "1",
      category: "Film",
      month: "JUN",
      year: "2022",
      title: "Pax, and other films after too",
      role: "Theater Goer Civil War Era",
      production: "Sessions\nBroad & Lombard Streets, Phila. PA",
      description: "Supporting role in a period drama.",
      posterUrl: "",
    },
    {
      id: "2",
      category: "Television",
      month: "MAR",
      year: "2022",
      title: "SERVANT",
      role: "ER PATIENT",
      production: "Uncle George Productions, LLC\nApple TV+",
      link: "http://castinghl.com",
      posterUrl:
        "https://images.unsplash.com/photo-1616530940355-351fabd9524b?w=200&h=300&fit=crop",
    },
    {
      id: "3",
      category: "Theater",
      month: "JAN",
      year: "2025",
      title: "Shear Madness",
      role: "Eddie Lawrence",
      production: "Robert Lohrmann / The Kennedy Center",
      posterUrl: "",
    },
    {
      id: "4",
      category: "Short Film",
      month: "FEB",
      year: "2024",
      title: "The Silent Echo",
      role: "Lead",
      production: "Indie Production",
      views: "1.2M Views",
      link: "https://youtube.com/watch?v=...",
      posterUrl:
        "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=200&h=300&fit=crop",
    },
    {
      id: "5",
      category: "Film",
      month: "DEC",
      year: "2021",
      title: "Midnight in Mumbai",
      role: "Supporting",
      production: "Red Chillies Ent.",
      views: "5M Views",
      posterUrl:
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=200&h=300&fit=crop",
    },
    {
      id: "6",
      category: "Film",
      month: "OCT",
      year: "2020",
      title: "The Last Train",
      role: "Detective Raj",
      production: "Dharma Productions",
      views: "2.3M Views",
      posterUrl:
        "https://images.unsplash.com/photo-1478720568477-152d9b164e63?w=200&h=300&fit=crop",
    },
    {
      id: "7",
      category: "Film",
      month: "JUL",
      year: "2019",
      title: "Echoes of Silence",
      role: "Antagonist",
      production: "Yash Raj Films",
      views: "1.5M Views",
      posterUrl:
        "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=200&h=300&fit=crop",
    },
    {
      id: "8",
      category: "Film",
      month: "MAY",
      year: "2018",
      title: "Urban Jungle",
      role: "Lead",
      production: "Excel Entertainment",
      views: "800K Views",
      posterUrl:
        "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=200&h=300&fit=crop",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Credit>>({
    category: "Film",
    month: "JAN",
    year: new Date().getFullYear().toString(),
  });

  const handleEdit = (credit: Credit) => {
    // Split role if roleType/characterName not present (for backward compatibility)
    const initialFormData = { ...credit };

    if (!credit.roleType && !credit.characterName && credit.role) {
      // Simple heuristic or just set characterName as full role string
      initialFormData.characterName = credit.role;
      initialFormData.roleType = "Lead"; // Default fallback
    }

    setFormData(initialFormData);
    setEditingId(credit.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setCredits(credits.filter((c) => c.id !== id));
  };

  const handleSave = () => {
    // Validation
    if (!formData.title) return;

    // Construct composite role string if needed for display
    const finalRole =
      formData.roleType && formData.characterName
        ? `${formData.roleType} - ${formData.characterName}`
        : formData.role || formData.characterName || "Unknown Role";

    const creditToSave = {
      ...formData,
      role: finalRole, // Keep role for display compatibility
    };

    if (editingId) {
      setCredits(
        credits.map((c) =>
          c.id === editingId ? ({ ...c, ...creditToSave } as Credit) : c,
        ),
      );
    } else {
      const newCredit = {
        ...creditToSave,
        id: Date.now().toString(),
      } as Credit;
      setCredits([newCredit, ...credits]);
    }

    setShowForm(false);
    setEditingId(null);
    setFormData({
      category: "Film",
      month: "JAN",
      year: new Date().getFullYear().toString(),
      roleType: "Lead",
      characterName: "",
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Film":
        return <Film className="w-5 h-5" />;
      case "Television":
        return <Tv className="w-5 h-5" />;
      case "Web Series":
        return <Tv className="w-5 h-5" />;
      case "Theater":
        return <Mic2 className="w-5 h-5" />;
      case "Short Film":
        return <Video className="w-5 h-5" />;
      case "Commercial":
        return <Video className="w-5 h-5" />;
      default:
        return <Film className="w-5 h-5" />;
    }
  };

  // Group credits by category
  const groupedCredits = credits.reduce(
    (acc, credit) => {
      if (!acc[credit.category]) acc[credit.category] = [];
      acc[credit.category].push(credit);
      return acc;
    },
    {} as Record<string, Credit[]>,
  );

  // Define category order
  const categoryOrder = [
    "Film",
    "Television",
    "Web Series",
    "Short Film",
    "Commercial",
    "Theater",
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold text-zinc-900">
            Credits & Experience
          </h2>
          <div className="group relative">
            <Info className="w-5 h-5 text-zinc-400 cursor-help" />
            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-64 p-2 bg-zinc-900 text-white text-xs rounded shadow-lg z-10 pointer-events-none">
              Add your past work experience, films, and projects. Grouped by
              category.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="bg-zinc-100 p-1 rounded-lg flex items-center border border-zinc-200">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-md transition-all ${
                viewMode === "grid"
                  ? "bg-white text-[#007FFF] shadow-sm ring-1 ring-black/5"
                  : "text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200/50"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-md transition-all ${
                viewMode === "list"
                  ? "bg-white text-[#007FFF] shadow-sm ring-1 ring-black/5"
                  : "text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200/50"
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {!showForm && (
            <Button
              onClick={() => setShowForm(true)}
              className="bg-[#007FFF] hover:bg-[#0066CC] text-white shadow-sm font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Credit
            </Button>
          )}
        </div>
      </div>

      {showForm && (
        <Card className="p-6 rounded-xl border border-zinc-200 shadow-sm bg-white animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-zinc-900 font-bold text-base">
                {editingId ? "Edit Credit" : "Add New Credit"}
              </h3>
              <p className="text-sm text-zinc-500 font-medium mt-0.5">
                Add details about your project to showcase your experience.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowForm(false)}
              className="h-8 w-8 p-0 rounded-full hover:bg-zinc-100 text-zinc-500"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-zinc-700 font-medium text-sm">
                Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.category}
                onValueChange={(val: any) =>
                  setFormData({ ...formData, category: val })
                }
              >
                <SelectTrigger className="h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryOrder.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-zinc-700 font-medium text-sm">
                  Month
                </Label>
                <Select
                  value={formData.month}
                  onValueChange={(val) =>
                    setFormData({ ...formData, month: val })
                  }
                >
                  <SelectTrigger className="h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    {MONTHS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-700 font-medium text-sm">
                  Year <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  value={formData.year || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, year: e.target.value })
                  }
                  className="h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label className="text-zinc-700 font-medium text-sm">
                Project Title <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="e.g. The Dark Knight"
                value={formData.title || ""}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-700 font-medium text-sm">
                Role <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.roleType || "Lead"}
                onValueChange={(val) =>
                  setFormData({ ...formData, roleType: val })
                }
              >
                <SelectTrigger className="h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg bg-white">
                  <SelectValue placeholder="Select role type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Lead">Lead</SelectItem>
                  <SelectItem value="Supporting">Supporting</SelectItem>
                  <SelectItem value="Cameo">Cameo</SelectItem>
                  <SelectItem value="Background">Background</SelectItem>
                  <SelectItem value="Voice">Voice</SelectItem>
                  <SelectItem value="Stunt">Stunt Double</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-700 font-medium text-sm">
                Character Name <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="e.g. Joker"
                value={formData.characterName || ""}
                onChange={(e) =>
                  setFormData({ ...formData, characterName: e.target.value })
                }
                className="h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-700 font-medium text-sm">
                Production / Venue / Director
              </Label>
              <Input
                placeholder="e.g. Warner Bros / Christopher Nolan"
                value={formData.production || ""}
                onChange={(e) =>
                  setFormData({ ...formData, production: e.target.value })
                }
                className="h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-700 font-medium text-sm">
                Project Link (Optional)
              </Label>
              <div className="relative">
                <ExternalLink className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <Input
                  placeholder="https://..."
                  value={formData.link || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, link: e.target.value })
                  }
                  className="pl-9 h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label className="text-zinc-700 font-medium text-sm">
                Stats / Views (Optional)
              </Label>
              <div className="relative">
                <Eye className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <Input
                  placeholder="e.g. 1M Views"
                  value={formData.views || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, views: e.target.value })
                  }
                  className="pl-9 h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm rounded-lg"
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <Label className="text-zinc-700 font-medium text-sm">
                Poster Image
              </Label>

              <div className="border border-dashed border-zinc-300 rounded-xl p-8 bg-zinc-50/50 hover:bg-zinc-50 hover:border-[#007FFF]/50 transition-all text-center relative group cursor-pointer">
                {/* File Input */}
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 10 * 1024 * 1024) {
                        alert("File size must be less than 10MB");
                        return;
                      }
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setFormData((prev: any) => ({
                          ...prev,
                          posterUrl: reader.result as string,
                        }));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />

                {formData.posterUrl ? (
                  <div className="relative inline-block shadow-md rounded-lg overflow-hidden group/image border border-zinc-200">
                    <img
                      src={formData.posterUrl}
                      alt="Preview"
                      className="h-48 w-auto object-cover"
                    />

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/image:opacity-100 flex items-center justify-center transition-opacity pointer-events-none">
                      <span className="text-white text-xs font-bold bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/30">
                        Change Image
                      </span>
                    </div>

                    {/* Remove Button - Z-index higher than input */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setFormData((prev: any) => ({
                          ...prev,
                          posterUrl: "",
                        }));
                      }}
                      className="absolute top-2 right-2 p-1.5 bg-white text-zinc-500 hover:text-red-500 rounded-full shadow-md z-20 hover:bg-red-50 transition-colors border border-zinc-100"
                      title="Remove Image"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-zinc-900">
                        <span className="text-[#007FFF] hover:underline">
                          Click to upload
                        </span>{" "}
                        or drag and drop
                      </p>
                      <p className="text-xs text-zinc-500 font-medium">
                        SVG, PNG, JPG or GIF (max. 10MB)
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-zinc-100">
            <Button
              variant="outline"
              onClick={() => setShowForm(false)}
              className="h-9 text-sm font-semibold text-zinc-700 border-zinc-200"
            >
              Cancel
            </Button>
            <Button
              className="h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-semibold shadow-sm"
              onClick={handleSave}
            >
              {editingId ? "Save Changes" : "Add Credit"}
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-12">
        {categoryOrder.map((category) => {
          const catCredits = groupedCredits[category];
          if (!catCredits?.length) return null;

          return (
            <div key={category} className="space-y-6">
              <div className="flex items-center justify-between pb-0 border-b-0">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-[#007FFF]/10 rounded-md text-[#007FFF]">
                    {getCategoryIcon(category)}
                  </div>
                  <h3 className="text-xl font-bold text-zinc-900">
                    {category}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-zinc-500 bg-zinc-100 px-3 py-1 rounded-full">
                  {catCredits.length} Credits
                </span>
              </div>

              {viewMode === "grid" ? (
                // GRID VIEW (Matches Screenshot)
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {catCredits
                    .sort((a, b) => parseInt(b.year) - parseInt(a.year))
                    .map((credit) => (
                      <div
                        key={credit.id}
                        className="group flex flex-col gap-3 relative cursor-pointer"
                        onClick={() => handleEdit(credit)}
                      >
                        {/* Image Container */}
                        <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-zinc-100 ring-1 ring-black/5 transition-all duration-300 group-hover:ring-[#007FFF]/50 group-hover:shadow-lg">
                          {credit.posterUrl ? (
                            <img
                              src={credit.posterUrl}
                              alt={credit.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-50 text-zinc-300">
                              <Film className="w-8 h-8 opacity-20 mb-2" />
                              <span className="text-[10px] font-medium uppercase tracking-wider opacity-40">
                                No Image
                              </span>
                            </div>
                          )}

                          {/* Category Tag (Top Left - Inside Image) */}
                          <div className="absolute top-2.5 left-2.5">
                            <span className="px-2 py-1 bg-zinc-900/90 text-white text-[9px] font-bold uppercase tracking-wider rounded backdrop-blur-sm shadow-sm">
                              {credit.category}
                            </span>
                          </div>

                          {/* Hover Edit Overlay */}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                            <Button
                              size="sm"
                              variant="secondary"
                              className="h-8 text-xs font-medium"
                            >
                              Edit Credit
                            </Button>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="space-y-0.5">
                          <div className="flex items-start justify-between gap-3">
                            <h3
                              className="font-bold text-zinc-900 text-sm leading-snug line-clamp-2 group-hover:text-[#007FFF] transition-colors"
                              title={credit.title}
                            >
                              {credit.title}
                            </h3>
                            <span className="text-xs font-medium text-zinc-400 shrink-0 tabular-nums pt-0.5">
                              {credit.year}
                            </span>
                          </div>

                          <p className="text-xs text-zinc-500 font-medium truncate">
                            {credit.role}
                          </p>

                          <div className="pt-0.5">
                            <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider truncate opacity-80">
                              {credit.production}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                // LIST VIEW (Redesigned based on screenshot)
                <div className="space-y-4">
                  {catCredits
                    .sort((a, b) => parseInt(b.year) - parseInt(a.year))
                    .map((credit) => (
                      <div
                        key={credit.id}
                        className="group relative bg-white border border-zinc-200 rounded-2xl p-4 hover:border-[#007FFF]/30 transition-all hover:shadow-md"
                      >
                        <div className="flex flex-col md:flex-row items-center gap-6">
                          {/* Date Section */}
                          <div className="flex flex-col items-center md:items-start min-w-[80px] md:border-r md:border-zinc-100 md:pr-6 self-stretch justify-center">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">
                              RELEASE
                            </span>
                            <span className="text-3xl font-bold text-zinc-900 leading-none">
                              {credit.year}
                            </span>
                          </div>

                          {/* Main Info */}
                          <div className="flex-1 text-center md:text-left space-y-1">
                            <h4 className="text-lg font-bold text-zinc-900 group-hover:text-[#007FFF] transition-colors">
                              {credit.title}
                            </h4>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-sm text-zinc-500 font-medium">
                              <span>{credit.role}</span>
                              <span className="w-1 h-1 rounded-full bg-zinc-300"></span>
                              <span>{credit.category}</span>
                            </div>
                          </div>

                          {/* Right Side Info */}
                          <div className="flex flex-col items-center md:items-end gap-0.5 text-center md:text-right min-w-[140px]">
                            <span className="text-sm font-bold text-zinc-900">
                              {credit.production}
                            </span>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                              {credit.category.toUpperCase()}
                            </span>
                            {credit.link && (
                              <a
                                href={credit.link}
                                target="_blank"
                                className="flex items-center gap-1 text-xs font-bold text-[#007FFF] hover:text-[#0066CC] mt-1 group/link"
                              >
                                Watch{" "}
                                <ExternalLink className="w-3 h-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                              </a>
                            )}
                          </div>

                          {/* Image Thumbnail */}
                          <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-zinc-100 shadow-sm border border-zinc-200 group-hover:ring-2 ring-[#007FFF]/20 transition-all shrink-0">
                            {credit.posterUrl ? (
                              <img
                                src={credit.posterUrl}
                                className="w-full h-full object-cover"
                                alt={credit.title}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-300 bg-zinc-50">
                                <Film className="w-4 h-4 opacity-40" />
                              </div>
                            )}

                            {/* Edit Controls Overlay */}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 backdrop-blur-[1px]">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(credit);
                                }}
                                className="p-1.5 bg-white text-zinc-900 rounded-full hover:scale-110 transition-transform shadow-sm"
                                title="Edit"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(credit.id);
                                }}
                                className="p-1.5 bg-white text-red-600 rounded-full hover:scale-110 transition-transform shadow-sm"
                                title="Delete"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          );
        })}

        {credits.length === 0 && !showForm && (
          <div className="text-center py-16 border-2 border-dashed border-zinc-200 rounded-xl bg-zinc-50/50">
            <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center mx-auto mb-4 text-zinc-400">
              <Film className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900">
              No credits added yet
            </h3>
            <p className="text-zinc-500 font-medium mb-8 max-w-sm mx-auto">
              Start building your filmography by adding your past work
              experience, films, and projects.
            </p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold h-10 px-6 shadow-sm shadow-blue-200"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add First Credit
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
