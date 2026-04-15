"use client";

// import { Shield } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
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
import { api } from "@/shared/lib/api/client";

// Component: Crew Basic Info
export default function CrewBasicInfo({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  const [softwareMap, setSoftwareMap] = useState<Record<string, any[]>>({});
  const [departments, setDepartments] = useState<any[]>([]);

  const OTHER_DEPARTMENT_ID = "1f6c20f5-06d0-43f5-9588-e7437aec8410";
  const OTHER_SUBDEPARTMENT_ID = "43ed3090-0e6b-4673-9fef-6429fe9e92d0";

  const isOtherDepartment = formData.department === OTHER_DEPARTMENT_ID;
  const isOtherSubDepartment = formData.position === OTHER_SUBDEPARTMENT_ID;

  const EXPERIENCE_LEVEL = {
    entry_level: "Entry Level / Fresher",
    "0_1_years": "0–1 Years",
    "1_3_years": "1–3 Years",
    "3_5_years": "3–5 Years",
    "5_10_years": "5–10 Years",
    "10_plus_years": "10+ Years (Senior)",
    expert_master_level: "Expert / Master Level",
  } as const;

  const SOFTWARE_TABS = [
    { key: "Video", label: "Video Editing Software" },
    { key: "Vfx", label: "VFX & Motion Graphics Software" },
    { key: "Color", label: "Color Grading Software" },
    { key: "Audio", label: "Audio / Sound Software" },
    { key: "Design", label: "Graphic Design Software" },
    { key: "Production", label: "Production & Management Software" },
    { key: "Camera", label: "Camera & Technical Software" },
  ];

  const [activeTab, setActiveTab] = useState("video");
  const selectedDepartment = useMemo(() => {
    return departments.find((d) => d.id === formData.department);
  }, [departments, formData.department]);

  useEffect(() => {
    // const fetchDepartments = async () => {
    //   try {
    //     const res: any = await api.getWithParams("/department-list", {
    //       paginate: false,
    //     });

    //     console.log("RESSOOOO", res.results);

    //     const map = new Map<string, string>();
    //     res.forEach((item: any) => {
    //       if (!map.has(item.id)) {
    //         map.set(item.id, item.name || item.id);
    //       }
    //     });

    //     const list: { id: string; name: string }[] = Array.from(
    //       map.entries(),
    //     ).map(([id, name]) => ({
    //       id,
    //       name,
    //     }));

    //     setDepartments(list);
    //   } catch (err) {
    //     console.error("Failed to load departments", err);
    //   }
    // };

    const fetchDepartments = async () => {
      try {
        const res: any = await api.getWithParams("/department-list", {
          paginate: false,
          is_crew: true,
        });

        setDepartments(res.results); // store full structure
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
        const res: any = await api.get(
          "/audition-projects/software-requirements/?paginate=False",
        );
        const map: Record<string, any[]> = {};
        res.results.forEach((item: any) => {
          map[item.code] = item.software_list;
        });

        setSoftwareMap(map);
      } catch (err) {
        console.error("Failed to load software requirements", err);
      }
    };

    fetchSoftware();
  }, []);

  // Create ID -> Name lookup map
  const softwareLookup = useMemo(() => {
    const map: Record<string, string> = {};

    Object.values(softwareMap).forEach((category: any) => {
      category.forEach((tool: any) => {
        map[tool.id] = tool.name;
      });
    });

    return map;
  }, [softwareMap]);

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

      <div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="department" className="font-semibold">
              Department <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.department}
              onValueChange={(v) => {
                updateField("department", v);
                updateField("position", ""); // reset subdepartment
              }}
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
            <Label htmlFor="subDepartment" className="font-semibold">
              Sub Department / Position <span className="text-red-500">*</span>
            </Label>

            <Select
              value={formData.position}
              onValueChange={(v) => updateField("position", v)}
              disabled={!selectedDepartment}
            >
              <SelectTrigger id="subDepartment" className="mt-2">
                <SelectValue placeholder="Select position" />
              </SelectTrigger>

              <SelectContent>
                {selectedDepartment?.sub_departments?.map((sub: any) => (
                  <SelectItem key={sub.id} value={sub.id}>
                    {sub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {(isOtherDepartment || isOtherSubDepartment) && (
          <div className="grid grid-cols-2 gap-4">
            {isOtherDepartment && (
              <div>
                <Input
                  className="mt-2"
                  placeholder="Enter department name"
                  value={formData.other_department || ""}
                  onChange={(e) =>
                    updateField("other_department", e.target.value)
                  }
                />
              </div>
            )}

            {isOtherSubDepartment && (
              <div>
                <Input
                  className="mt-2"
                  placeholder="Enter subdepartment name"
                  value={formData.other_subdepartment || ""}
                  onChange={(e) =>
                    updateField("other_subdepartment", e.target.value)
                  }
                />
              </div>
            )}
          </div>
        )}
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
        <Label htmlFor="technicalRequirements" className="font-semibold">
          Job Description & Responsibilities{" "}
          <span className="text-red-500">*</span>
        </Label>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">
            Under 300 characters attracts better applications
          </p>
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
        <Textarea
          id="technicalRequirements"
          placeholder="Detailed description of the role, day-to-day responsibilities, what they'll be working on, deliverables..."
          rows={10}
          maxLength={800}
          value={formData.technicalRequirements}
          onChange={(e) => updateField("technicalRequirements", e.target.value)}
          className="mt-2 w-full"
        />
      </div>

      <div className="border rounded-lg p-4 space-y-6">
        <Label className="font-semibold block">
          Software / Tools Required (Optional)
        </Label>

        {/* SELECTED TOOLS DISPLAY */}
        {((formData.softwareTools && formData.softwareTools.length > 0) ||
          (formData.otherSoftwares && formData.otherSoftwares.length > 0)) && (
          <div className="border-b pb-4 rounded">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-700">
                Selected Tools (
                {(formData.softwareTools?.length || 0) +
                  (formData.otherSoftwares?.length || 0)}
                )
              </p>

              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-xs text-red-600"
                onClick={() => {
                  updateField("softwareTools", []);
                  updateField("otherSoftwares", []);
                }}
              >
                Clear All
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.softwareTools?.map((id: string) => (
                <div
                  key={id}
                  className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-sm text-sm shadow-sm hover:border-zinc-300 transition"
                >
                  <span className="font-medium text-zinc-900">
                    {softwareLookup[id] || id}
                  </span>

                  <button
                    onClick={() => toggleArrayField("softwareTools", id)}
                    className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                  >
                    ×
                  </button>
                </div>
              ))}

              {formData.otherSoftwares?.map((software: string) => (
                <div
                  key={software}
                  className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-sm text-sm shadow-sm hover:border-zinc-300 transition"
                >
                  <span className="font-medium text-zinc-900">{software}</span>

                  <button
                    onClick={() => toggleArrayField("otherSoftwares", software)}
                    className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORY TABS */}
        <div className="flex items-center w-[645px] overflow-x-scroll border-b border-zinc-200 mb-4">
          {SOFTWARE_TABS.map((tab, index) => (
            <div key={tab.key} className="flex items-center shrink-0">
              <button
                onClick={() => setActiveTab(tab.key)}
                className={`relative px-8 pb-2.5 text-sm font-semibold transition whitespace-nowrap ${
                  activeTab === tab.key
                    ? "text-[#007FFF]"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                {tab.key}

                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#007FFF] rounded-t-full" />
                )}
              </button>

              {index < SOFTWARE_TABS.length - 1 && (
                <div className="h-4 w-px bg-zinc-300" />
              )}
            </div>
          ))}
        </div>

        {/* SOFTWARE LIST */}
        <div>
          <h4 className="text-zinc-900 font-medium text-sm mb-3">
            {
              SOFTWARE_TABS.find((t) => t.key === activeTab.toLowerCase())
                ?.label
            }
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {(softwareMap[activeTab.toLowerCase()] || []).map((tool: any) => {
              const selected = formData.softwareTools?.includes(tool.id);

              return (
                <label
                  key={tool.id}
                  className={`relative flex items-center justify-between px-3 py-2 rounded-lg border transition cursor-pointer ${
                    selected
                      ? "border-gray-100 bg-zinc-50/50 shadow-sm"
                      : "border-zinc-200 bg-white hover:shadow-sm"
                  }`}
                >
                  <span className="text-sm font-medium text-zinc-900">
                    {tool.name}
                  </span>

                  <Checkbox
                    checked={selected}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool.id)
                    }
                    className={`w-4 h-4 ${
                      selected
                        ? "data-[state=checked]:bg-[#007FFF] data-[state=checked]:border-[#007FFF]"
                        : ""
                    }`}
                  />
                </label>
              );
            })}
          </div>
        </div>

        {/* CUSTOM SOFTWARE */}
        <div className="mt-5 pt-4 border-t">
          <Label className="text-sm font-medium">
            Other Software (comma separated)
          </Label>

          <Input
            placeholder="Unreal Engine, Unity, AutoCAD..."
            className="mt-2"
            onBlur={(e) => {
              if (!e.target.value.trim()) return;

              const tools = e.target.value
                .split(",")
                .map((t) => t.trim())
                .filter((t) => t);

              tools.forEach((tool) => {
                if (!formData.otherSoftwares?.includes(tool)) {
                  toggleArrayField("otherSoftwares", tool);
                }
              });

              e.target.value = "";
            }}
          />

          <p className="text-xs text-muted-foreground mt-1">
            Press Enter or Tab to add
          </p>
        </div>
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
