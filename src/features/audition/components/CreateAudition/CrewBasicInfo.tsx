"use client";

// import { Shield } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DebouncedTextarea } from "@/components/ui/DebouncedForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  IndianRupee,
  Cpu,
  Terminal,
  Settings as SettingsIcon,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { cn } from "@/lib/utils";

// Component: Crew Basic Info
export default function CrewBasicInfo({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  // Queries
  const { data: departments = [] } = useQuery({
    // is_crew=true excludes the cast-only "Actor (Cast)" department, which
    // should never be selectable on the crew role form.
    queryKey: ["department-list", "crew"],
    queryFn: async () => {
      const { data } = await apiClient.get(
        "/department-list?paginate=false&is_crew=true",
      );
      return data.results || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: softwareMap = {} } = useQuery({
    queryKey: ["software-requirements"],
    queryFn: async () => {
      const { data } = await apiClient.get(
        "/audition-projects/software-requirements/?paginate=False",
      );
      const map: Record<string, any[]> = {};
      data.results.forEach((item: any) => {
        map[item.code.toLowerCase()] = item.software_list;
      });
      return map;
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: equipmentCategories = [] } = useQuery({
    queryKey: ["equipment-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/equipment-list/");
      return data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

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
    { key: "video", label: "Video" },
    { key: "vfx", label: "VFX" },
    { key: "color", label: "Color" },
    { key: "audio", label: "Audio" },
    { key: "design", label: "Design" },
    { key: "production", label: "Production" },
  ];

  const [activeSoftTab, setActiveSoftTab] = useState("video");
  const [activeEquipTabId, setActiveEquipTabId] = useState("");
  const [otherSoftInput, setOtherSoftInput] = useState("");
  const [otherEquipInput, setOtherEquipInput] = useState("");

  useEffect(() => {
    if (equipmentCategories.length > 0 && !activeEquipTabId) {
      setActiveEquipTabId(equipmentCategories[0].id);
    }
  }, [equipmentCategories]);
  const selectedDepartment = useMemo(() => {
    return departments.find((d: any) => d.id === formData.department);
  }, [departments, formData.department]);

  // Create ID -> Name lookup map
  // Create lookup maps
  const softwareLookup = useMemo(() => {
    const map: Record<string, string> = {};
    Object.values(softwareMap).forEach((category: any) => {
      category.forEach((tool: any) => {
        map[tool.id] = tool.name;
      });
    });
    return map;
  }, [softwareMap]);

  const equipmentLookup = useMemo(() => {
    const map: Record<string, string> = {};
    equipmentCategories.forEach((cat: any) => {
      cat.crew_equipment.forEach((eq: any) => {
        map[eq.id] = eq.name;
      });
    });
    return map;
  }, [equipmentCategories]);

  const activeEquipCategory = useMemo(() => {
    return equipmentCategories.find((c: any) => c.id === activeEquipTabId);
  }, [equipmentCategories, activeEquipTabId]);

  const handleAddOtherSoftware = () => {
    if (!otherSoftInput.trim()) return;
    if (!formData.otherSoftwares?.includes(otherSoftInput.trim())) {
      toggleArrayField("otherSoftwares", otherSoftInput.trim());
    }
    setOtherSoftInput("");
  };

  const handleAddOtherEquipment = () => {
    if (!otherEquipInput.trim()) return;
    if (!formData.otherEquipments?.includes(otherEquipInput.trim())) {
      toggleArrayField("otherEquipments", otherEquipInput.trim());
    }
    setOtherEquipInput("");
  };

  return (
    <div className="space-y-6">
      <div className="p-4 bg-blue-50 border-l-4 border-l-blue-600 rounded">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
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
                {departments.map((dept: any) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="subDepartment" className="font-semibold">
            Position / Job Title <span className="text-red-500">*</span>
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
        <div className="mt-4">
          <Label htmlFor="jobTitle" className="font-semibold">
            Role Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="jobTitle"
            className="mt-2"
            placeholder="e.g., Lead Cinematographer, Sound Designer"
            value={formData.jobTitle || ""}
            onChange={(e) => updateField("jobTitle", e.target.value)}
          />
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
            value={formData.numberOfOpenings || ""}
            onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
            onChange={(e) =>
              updateField("numberOfOpenings", Math.max(1, parseInt(e.target.value) || 1))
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
        <DebouncedTextarea
          id="technicalRequirements"
          placeholder="Detailed description of the role, day-to-day responsibilities, what they'll be working on, deliverables..."
          rows={10}
          maxLength={800}
          value={formData.technicalRequirements}
          onChange={(val) => updateField("technicalRequirements", val)}
          className="mt-2 w-full"
        />
      </div>

      {/* SOFTWARE SECTION */}
      <Card className="border border-zinc-300 rounded-xl shadow-sm overflow-hidden bg-white">
        <CardHeader className="bg-zinc-50/50 border-b border-zinc-200 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
              <Cpu className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-left">
              <span className="text-base font-bold text-slate-900 block">
                Technical Skills & Software Proficiency
              </span>
              <p className="text-[11px] text-zinc-500 font-normal">
                Select software tools you are proficient in
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
        {((formData.softwareTools && formData.softwareTools.length > 0) ||
          (formData.otherSoftwares && formData.otherSoftwares.length > 0)) && (
          <div className="flex flex-wrap gap-2 mb-4">
            {formData.softwareTools?.map((id: string) => (
              <Badge
                key={id}
                variant="outline"
                className="pl-3 pr-1 py-1 bg-white border-zinc-200 text-zinc-900 rounded-full flex items-center gap-1.5 shadow-sm"
              >
                {softwareLookup[id] || id}
                <button
                  type="button"
                  onClick={() => toggleArrayField("softwareTools", id)}
                  className="hover:bg-zinc-100 rounded-full p-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              </Badge>
            ))}
            {formData.otherSoftwares?.map((software: string) => (
              <Badge
                key={software}
                variant="outline"
                className="pl-3 pr-1 py-1 bg-white border-zinc-200 text-zinc-900 rounded-full flex items-center gap-1.5 shadow-sm"
              >
                {software}
                <button
                  type="button"
                  onClick={() => toggleArrayField("otherSoftwares", software)}
                  className="hover:bg-zinc-100 rounded-full p-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {/* CATEGORY TABS */}
        <div className="flex items-center gap-6 border-b border-zinc-100 overflow-x-auto no-scrollbar">
          {SOFTWARE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveSoftTab(tab.key)}
              className={cn(
                "relative pb-3 text-sm font-bold transition-all whitespace-nowrap",
                activeSoftTab === tab.key
                  ? "text-[#4880FF]"
                  : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              {tab.label}
              {activeSoftTab === tab.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#4880FF] rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* SOFTWARE GRID */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="text-[13px] font-bold text-[#111827]">
              {SOFTWARE_TABS.find((t) => t.key === activeSoftTab)?.label} Editing Software
            </h4>
            <Badge className="bg-zinc-100 text-zinc-500 font-medium text-[10px] rounded-sm px-2 py-0.5">
              Select all that apply
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(softwareMap[activeSoftTab] || []).map((tool: any) => {
              const selected = formData.softwareTools?.includes(tool.id);
              return (
                <label
                  key={tool.id}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 rounded-xl border transition-all cursor-pointer select-none",
                    selected
                      ? "border-[#4880FF]/30 bg-blue-50/20 shadow-sm"
                      : "border-zinc-100 bg-white hover:border-zinc-200"
                  )}
                >
                  <span className={cn(
                    "text-[13px] font-bold",
                    selected ? "text-[#4880FF]" : "text-zinc-700"
                  )}>
                    {tool.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-px h-4 bg-zinc-100" />
                    <Checkbox
                      checked={selected}
                      onCheckedChange={() => toggleArrayField("softwareTools", tool.id)}
                      className="w-4.5 h-4.5 rounded-md border-zinc-400 data-[state=checked]:bg-[#4880FF]"
                    />
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* ADD OTHER SOFTWARE */}
        <div className="space-y-2 pt-4">
          <Label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
            Add Other Software
          </Label>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Type software name and press Enter..."
              value={otherSoftInput}
              onChange={(e) => setOtherSoftInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddOtherSoftware()}
              className="h-11 rounded-xl border-zinc-200 bg-white"
            />
            <Button
              type="button"
              onClick={handleAddOtherSoftware}
              className="shrink-0 w-11 h-11 rounded-xl bg-[#4880FF] hover:bg-[#3b6ae0]"
            >
              <Plus className="w-5 h-5 text-white" />
            </Button>
          </div>
        </div>

        {/* INFO BOX */}
        <div className="p-4 bg-[#F0F7FF] border border-blue-100 rounded-2xl flex gap-3 items-start">
          <div className="w-8 h-8 rounded-lg bg-white border border-blue-100 flex items-center justify-center shrink-0">
            <Terminal className="w-4 h-4 text-[#4880FF]" />
          </div>
          <div className="space-y-0.5">
            <h5 className="text-[11px] font-bold text-[#4880FF] uppercase tracking-wider">
              Software Proficiency
            </h5>
            <p className="text-[12px] text-blue-700 font-medium leading-relaxed">
              Select the software tools you are comfortable using in a professional environment. You can list your physical equipment inventory in the next section.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>

      <Separator />

      {/* EQUIPMENT SECTION */}
      <Card className="border border-zinc-300 rounded-xl shadow-sm overflow-hidden bg-white">
        <CardHeader className="bg-zinc-50/50 border-b border-zinc-200 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F0F7FF] flex items-center justify-center">
              <SettingsIcon className="w-5 h-5 text-[#4880FF]" />
            </div>
            <div className="text-left">
              <span className="text-base font-bold text-slate-900 block">
                Equipment & Gear Operation
              </span>
              <p className="text-[11px] text-zinc-500 font-normal">
                Tools and hardware you can operate
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">

        {/* SELECTED EQUIPMENT TAGS */}
        {((formData.equipmentTools && formData.equipmentTools.length > 0) ||
          (formData.otherEquipments && formData.otherEquipments.length > 0)) && (
          <div className="flex flex-wrap gap-2 mb-4">
            {formData.equipmentTools?.map((id: string) => (
              <Badge
                key={id}
                variant="outline"
                className="pl-3 pr-1 py-1 bg-white border-zinc-200 text-zinc-900 rounded-full flex items-center gap-1.5 shadow-sm"
              >
                {equipmentLookup[id] || id}
                <button
                  type="button"
                  onClick={() => toggleArrayField("equipmentTools", id)}
                  className="hover:bg-zinc-100 rounded-full p-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              </Badge>
            ))}
            {formData.otherEquipments?.map((equip: string) => (
              <Badge
                key={equip}
                variant="outline"
                className="pl-3 pr-1 py-1 bg-white border-zinc-200 text-zinc-900 rounded-full flex items-center gap-1.5 shadow-sm"
              >
                {equip}
                <button
                  type="button"
                  onClick={() => toggleArrayField("otherEquipments", equip)}
                  className="hover:bg-zinc-100 rounded-full p-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {/* CATEGORY TABS */}
        <div className="flex items-center gap-8 border-b border-zinc-100 overflow-x-auto no-scrollbar">
          {equipmentCategories.map((cat: any) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveEquipTabId(cat.id)}
              className={cn(
                "relative pb-3 text-sm font-bold transition-all whitespace-nowrap",
                activeEquipTabId === cat.id
                  ? "text-[#4880FF]"
                  : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              {cat.name}
              {activeEquipTabId === cat.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#4880FF] rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* EQUIPMENT GRID */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="text-[13px] font-bold text-[#111827]">
              Professional {activeEquipCategory?.name || "Equipment"}
            </h4>
            <Badge className="bg-zinc-100 text-zinc-500 font-medium text-[10px] rounded-sm px-2 py-0.5">
              Select all that apply
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(activeEquipCategory?.crew_equipment || []).map((eq: any) => {
              const selected = formData.equipmentTools?.includes(eq.id);
              return (
                <label
                  key={eq.id}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 rounded-xl border transition-all cursor-pointer select-none",
                    selected
                      ? "border-[#4880FF]/30 bg-blue-50/20 shadow-sm"
                      : "border-zinc-100 bg-white hover:border-zinc-200"
                  )}
                >
                  <span className={cn(
                    "text-[13px] font-bold",
                    selected ? "text-[#4880FF]" : "text-zinc-700"
                  )}>
                    {eq.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-px h-4 bg-zinc-100" />
                    <Checkbox
                      checked={selected}
                      onCheckedChange={() => toggleArrayField("equipmentTools", eq.id)}
                      className="w-4.5 h-4.5 rounded-md border-zinc-400 data-[state=checked]:bg-[#4880FF]"
                    />
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* ADD OTHER EQUIPMENT */}
        <div className="space-y-2 pt-4">
          <Label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
            Add Other Equipment Proficiency
          </Label>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Type equipment name and press Enter..."
              value={otherEquipInput}
              onChange={(e) => setOtherEquipInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddOtherEquipment()}
              className="h-11 rounded-xl border-zinc-200 bg-white"
            />
            <Button
              type="button"
              onClick={handleAddOtherEquipment}
              className="shrink-0 w-11 h-11 rounded-xl bg-[#4880FF] hover:bg-[#3b6ae0]"
            >
              <Plus className="w-5 h-5 text-white" />
            </Button>
          </div>
        </div>

        {/* INFO BOX */}
        <div className="p-4 bg-[#F0F7FF] border border-blue-100 rounded-2xl flex gap-3 items-start">
          <div className="w-8 h-8 rounded-lg bg-white border border-blue-100 flex items-center justify-center shrink-0">
            <SettingsIcon className="w-4 h-4 text-[#4880FF]" />
          </div>
          <div className="space-y-0.5">
            <h5 className="text-[11px] font-bold text-[#4880FF] uppercase tracking-wider">
              Equipment Proficiency
            </h5>
            <p className="text-[12px] text-blue-700 font-medium leading-relaxed">
              Select the professional gear you are certified to operate. This helps productions match you with the right technical requirements.
            </p>
          </div>
        </div>
    
      </CardContent>
    </Card>

      <Separator />

      <div>
        <Label htmlFor="equipmentAccess" className="text-[13px] font-bold text-[#111827]">
          Equipment / Gear Requirements
        </Label>
        <DebouncedTextarea
          id="equipmentAccess"
          placeholder="Must have own camera, lighting kit, laptop, etc. OR equipment will be provided"
          rows={3}
          value={formData.equipmentAccess}
          onChange={(val) => updateField("equipmentAccess", val)}
          className="mt-2 rounded-xl border-zinc-200"
        />
      </div>
    
</div>
  );
}

