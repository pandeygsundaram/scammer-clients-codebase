"use client";

// import { Shield } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Alert, AlertDescription } from "../ui/alert";
import {
  Users,
  Briefcase,
  FileText,
  Video,
  Calendar,
  MapPin,
  DollarSign,
  Shield,
  Info,
  Plus,
  Trash2,
  Edit,
  Copy,
  Send,
  Save,
  Film,
  AlertCircle,
  CheckCircle2,
  Clock,
  Camera,
  Clapperboard,
  Star,
  Award,
  Heart,
  Zap,
} from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { useAppSelector } from "@/shared/store/hooks";
import { api } from "@/shared/lib/api/client";

// Component: Crew Basic Info
export default function CrewBasicInfo({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  const [softwareMap, setSoftwareMap] = useState<Record<string, any[]>>({});
  // const [experienceMap, setExperienceMap] = useState<Record<string, any[]>>({});
  const [departments, setDepartments] = useState<string[]>([]);

  const EXPERIENCE_LEVEL = {
    entry_level: "Entry Level / Fresher",
    "0_1_years": "0–1 Years",
    "1_3_years": "1–3 Years",
    "3_5_years": "3–5 Years",
    "5_10_years": "5–10 Years",
    "10_plus_years": "10+ Years (Senior)",
    expert_master_level: "Expert / Master Level",
  } as const;

  // useEffect(() => {
  //   const fetchExperience = async () => {
  //     try {
  //       const res = await api.get("/audition-projects/list-experience/");

  //       const map: Record<string, any[]> = {};
  //       res.forEach((item: any) => {
  //         map[item.category] = item.experience;
  //       });

  //       setExperienceMap(map);
  //     } catch (err) {
  //       console.error("Failed to load experience list", err);
  //     }
  //   };

  //   fetchExperience();
  // }, []);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await api.get("/subdepartment");

        const map = new Map<string, string>();
        console.log("Fetched departments:", res);
        res.forEach((item: any) => {
          // We assume department name is consistent across positions
          if (!map.has(item.id)) {
            map.set(item.id, item.name || item.id);
          }
        });

        const list = Array.from(map.entries()).map(([id, name]) => ({
          id,
          name, // fallback to ID if name not provided
        }));

        setDepartments(list);
      } catch (err) {
        console.error("Failed to load departments", err);
      }
    };

    fetchDepartments();
  }, []);

  useEffect(() => {
    console.log("Fetching software requirements for crew positions...");
    const fetchSoftware = async () => {
      try {
        const res = await api.get(
          "/audition-projects/software-requirements/?paginate=False",
        );
        console.log("Fetching software requirements ", res);

        const map: Record<string, any[]> = {};
        res.results.forEach((item: any) => {
          map[item.code] = item.software_list;
        });

        setSoftwareMap(map);
        console.log("Loaded software requirements:", map);
      } catch (err) {
        console.error("Failed to load software requirements", err);
      }
    };

    fetchSoftware();
  }, []);

  return (
    <div className="space-y-6">
      <div className="p-4 bg-blue-50 border-l-4 border-l-blue-600 rounded">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Crew Position Details</p>
            <p className="text-xs text-muted-foreground mt-1">
              Specify the role, responsibilities, and requirements for this
              position
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="department" className="font-semibold">
            Department <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.department}
            onValueChange={(v) => updateField("department", v)}
          >
            <SelectTrigger id="department" className="mt-2">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>

            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.id}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="position" className="font-semibold">
            Position / Job Title <span className="text-red-500">*</span>
          </Label>
          <Input
            id="position"
            placeholder="e.g., Co-Director, Assistant Director"
            value={formData.position}
            onChange={(e) => updateField("position", e.target.value)}
            className="mt-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="yearsExperience" className="font-semibold">
            Experience Level Required <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.yearsExperience}
            onValueChange={(v) => updateField("yearsExperience", v)}
          >
            <SelectTrigger id="yearsExperience" className="mt-2">
              <SelectValue placeholder="Select experience" />
            </SelectTrigger>

            <SelectContent>
              {Object.entries(EXPERIENCE_LEVEL).map(([id, label]) => (
                <SelectItem key={id} value={id}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="numberOfOpenings" className="font-semibold">
            Number of Openings <span className="text-red-500">*</span>
          </Label>
          <Input
            id="numberOfOpenings"
            type="number"
            min="1"
            max="100"
            placeholder="e.g., 1, 5, 8"
            value={formData.numberOfOpenings || 1}
            onChange={(e) =>
              updateField("numberOfOpenings", parseInt(e.target.value) || 1)
            }
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            How many people needed for this position
          </p>
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-2">
          <Label htmlFor="technicalRequirements" className="font-semibold">
            Job Description & Responsibilities{" "}
            <span className="text-red-500">*</span>
          </Label>
          <span
            className={`text-xs font-medium ${
              (formData.technicalRequirements?.length || 0) > 800
                ? "text-red-600"
                : (formData.technicalRequirements?.length || 0) < 300
                  ? "text-orange-600"
                  : "text-green-600"
            }`}
          >
            {formData.technicalRequirements?.length || 0} / 800 characters
          </span>
        </div>
        <p className="text-xs text-muted-foreground mb-2">
          Under 300 characters attracts better applications
        </p>
        <Textarea
          id="technicalRequirements"
          placeholder="Detailed description of the role, day-to-day responsibilities, what they'll be working on, deliverables..."
          rows={5}
          maxLength={800}
          value={formData.technicalRequirements}
          onChange={(e) => updateField("technicalRequirements", e.target.value)}
          className="mt-2"
        />
      </div>

      <div>
        <Label className="font-semibold mb-3 block">
          Software / Tools Required (Optional)
        </Label>

        {/* SELECTED TOOLS DISPLAY - INTERACTIVE */}
        {((formData.softwareTools && formData.softwareTools.length > 0) ||
          (formData.otherSoftwares && formData.otherSoftwares.length > 0)) && (
          <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-blue-700">
                Selected Tools (
                {(formData.softwareTools?.length || 0) +
                  (formData.otherSoftwares?.length || 0)}
                )
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => {
                  updateField("softwareTools", []);
                  updateField("otherSoftwares", []);
                }}
              >
                Clear All
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {formData.softwareTools?.map((tool) => (
                <Badge
                  key={`software-${tool}`}
                  variant="secondary"
                  className="text-xs pl-2 pr-1 py-1 cursor-pointer hover:bg-slate-300 transition-colors"
                >
                  {tool}
                  <button
                    onClick={() => toggleArrayField("softwareTools", tool)}
                    className="ml-1.5 hover:text-red-600"
                    aria-label={`Remove ${tool}`}
                  >
                    ×
                  </button>
                </Badge>
              ))}

              {formData.otherSoftwares?.map((software) => (
                <Badge
                  key={`other-${software}`}
                  variant="secondary"
                  className="text-xs pl-2 pr-1 py-1 cursor-pointer hover:bg-slate-300 transition-colors"
                >
                  {software}
                  <button
                    onClick={() => toggleArrayField("otherSoftwares", software)}
                    className="ml-1.5 hover:text-red-600"
                    aria-label={`Remove ${software}`}
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Tabs defaultValue="video" className="border rounded-lg p-3">
          <TabsList className="grid grid-cols-7 w-full mb-4">
            <TabsTrigger value="video" className="text-xs">
              Video
            </TabsTrigger>
            <TabsTrigger value="vfx" className="text-xs">
              VFX
            </TabsTrigger>
            <TabsTrigger value="color" className="text-xs">
              Color
            </TabsTrigger>
            <TabsTrigger value="audio" className="text-xs">
              Audio
            </TabsTrigger>
            <TabsTrigger value="design" className="text-xs">
              Design
            </TabsTrigger>
            <TabsTrigger value="production" className="text-xs">
              Production
            </TabsTrigger>
            <TabsTrigger value="camera" className="text-xs">
              Camera
            </TabsTrigger>
          </TabsList>

          {/* VIDEO EDITING TAB */}
          <TabsContent value="video" className="mt-0">
            <p className="text-xs font-semibold text-blue-600 mb-3">
              Video Editing Software
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(softwareMap.video || []).map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool.name}`}
                    checked={formData.softwareTools?.includes(tool.id)}
                    onCheckedChange={() => {
                      console.log("Toggling tool:", tool.id);
                      toggleArrayField("softwareTools", tool.id);
                    }}
                  />
                  <label
                    htmlFor={`tool-${tool.name}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool.name}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* VFX TAB */}
          <TabsContent value="vfx" className="mt-0">
            <p className="text-xs font-semibold text-purple-600 mb-3">
              VFX & Motion Graphics Software
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(softwareMap.vfx || []).map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool.name}`}
                    checked={formData.softwareTools?.includes(tool.id)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool.id)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool.name}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool.name}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* COLOR GRADING TAB */}
          <TabsContent value="color" className="mt-0">
            <p className="text-xs font-semibold text-green-600 mb-3">
              Color Grading Software
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(softwareMap.color || []).map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool.name}`}
                    checked={formData.softwareTools?.includes(tool.id)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool.id)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool.name}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool.name}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* AUDIO TAB */}
          <TabsContent value="audio" className="mt-0">
            <p className="text-xs font-semibold text-orange-600 mb-3">
              Audio / Sound Software
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(softwareMap.audio || []).map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool.name}`}
                    checked={formData.softwareTools?.includes(tool.id)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool.id)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool.name}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool.name}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* DESIGN TAB */}
          <TabsContent value="design" className="mt-0">
            <p className="text-xs font-semibold text-pink-600 mb-3">
              Graphic Design Software
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(softwareMap.design || []).map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool.name}`}
                    checked={formData.softwareTools?.includes(tool.id)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool.id)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool.name}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool.name}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* PRODUCTION TAB */}
          <TabsContent value="production" className="mt-0">
            <p className="text-xs font-semibold text-slate-600 mb-3">
              Production & Management Software
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(softwareMap.production || []).map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool.name}`}
                    checked={formData.softwareTools?.includes(tool.id)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool.id)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool.name}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool.name}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* CAMERA TAB */}
          <TabsContent value="camera" className="mt-0">
            <p className="text-xs font-semibold text-red-600 mb-3">
              Camera & Technical Software
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(softwareMap.camera || []).map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool.name}`}
                    checked={formData.softwareTools?.includes(tool.id)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool.id)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool.name}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool.name}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* CUSTOM SOFTWARE INPUT - INSIDE TABS */}
          <div className="mt-4 pt-4 border-t">
            <Label htmlFor="customSoftware" className="text-sm font-medium">
              Other Software (comma separated)
            </Label>
            <Input
              id="customSoftware"
              placeholder="e.g., Unreal Engine, Unity, AutoCAD, SketchUp..."
              className="mt-2"
              onBlur={(e) => {
                if (e.target.value.trim()) {
                  const customTools = e.target.value
                    .split(",")
                    .map((t) => t.trim())
                    .filter((t) => t);
                  customTools.forEach((tool) => {
                    if (!formData.otherSoftwares?.includes(tool)) {
                      toggleArrayField("otherSoftwares", tool);
                    }
                  });
                  e.target.value = "";
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (e.currentTarget.value.trim()) {
                    const customTools = e.currentTarget.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter((t) => t);
                    customTools.forEach((tool) => {
                      if (!formData.otherSoftwares?.includes(tool)) {
                        toggleArrayField("otherSoftwares", tool);
                      }
                    });
                    e.currentTarget.value = "";
                  }
                }
              }}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Press Enter or Tab to add
            </p>
          </div>
        </Tabs>
      </div>

      <div>
        <Label htmlFor="equipmentAccess" className="font-semibold">
          Equipment / Gear Requirements
        </Label>
        <Textarea
          id="equipmentAccess"
          placeholder="Must have own camera, lighting kit, laptop, etc. OR equipment will be provided"
          rows={3}
          value={formData.equipmentAccess}
          onChange={(e) => updateField("equipmentAccess", e.target.value)}
          className="mt-2"
        />
      </div>
    </div>
  );
}
