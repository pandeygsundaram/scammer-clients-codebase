import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import { Button } from "../../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Card } from "../../ui/card";
import {
  Upload,
  X,
  Plus,
  Camera,
  Briefcase,
  Award,
  Settings,
  Code,
  Globe,
  MapPin,
  User,
} from "lucide-react";
import { useState } from "react";

export function CrewProfileEnhanced() {
  const [technicalSkills, setTechnicalSkills] = useState([
    "DaVinci Resolve",
    "Final Cut Pro",
    "Adobe Premiere",
  ]);
  const [newTechnicalSkill, setNewTechnicalSkill] = useState("");
  const [equipment, setEquipment] = useState([
    "Sony A7S III",
    "DJI Ronin",
    "Sennheiser MKH 416",
  ]);
  const [newEquipment, setNewEquipment] = useState("");
  const [languages, setLanguages] = useState(["Hindi", "English"]);
  const [newLanguage, setNewLanguage] = useState("");
  const [certifications, setCertifications] = useState([
    "Drone Pilot License (DGCA)",
    "First Aid Certified",
  ]);
  const [newCertification, setNewCertification] = useState("");
  const [activeTab, setActiveTab] = useState("Video");
  const [activeEquipmentTab, setActiveEquipmentTab] = useState("Camera");

  const addTechnicalSkill = () => {
    if (
      newTechnicalSkill.trim() &&
      !technicalSkills.includes(newTechnicalSkill.trim())
    ) {
      setTechnicalSkills([...technicalSkills, newTechnicalSkill.trim()]);
      setNewTechnicalSkill("");
    }
  };

  const removeTechnicalSkill = (skill: string) =>
    setTechnicalSkills(technicalSkills.filter((s) => s !== skill));

  const addEquipment = () => {
    if (newEquipment.trim() && !equipment.includes(newEquipment.trim())) {
      setEquipment([...equipment, newEquipment.trim()]);
      setNewEquipment("");
    }
  };

  const removeEquipment = (eq: string) =>
    setEquipment(equipment.filter((e) => e !== eq));

  const addLanguage = () => {
    if (newLanguage.trim() && !languages.includes(newLanguage.trim())) {
      setLanguages([...languages, newLanguage.trim()]);
      setNewLanguage("");
    }
  };

  const removeLanguage = (lang: string) =>
    setLanguages(languages.filter((l) => l !== lang));

  const addCertification = () => {
    if (
      newCertification.trim() &&
      !certifications.includes(newCertification.trim())
    ) {
      setCertifications([...certifications, newCertification.trim()]);
      setNewCertification("");
    }
  };

  const removeCertification = (cert: string) =>
    setCertifications(certifications.filter((c) => c !== cert));

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left & Middle Columns - Form Fields */}
      <div className="col-span-2 space-y-6">
        {/* Basic Information */}
        <Card className="p-6 rounded-xl border border-zinc-200 shadow-sm bg-white">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100">
                <User className="w-4 h-4 text-[#007FFF]" />
              </div>
              <h3 className="text-zinc-900 font-bold text-lg tracking-tight">
                Basic Information
              </h3>
            </div>
            <span className="text-xs font-medium text-zinc-400 bg-zinc-50 px-3 py-1 rounded-full border border-zinc-100">
              Personal Details
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6 -mt-6">
            <div className="space-y-2">
              <Label
                htmlFor="department"
                className="text-zinc-700 text-sm font-medium"
              >
                Department <span className="text-red-500">*</span>
              </Label>
              <Select>
                <SelectTrigger className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:ring-1 focus:ring-[#007FFF] focus:border-[#007FFF]">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="camera">Camera</SelectItem>
                  <SelectItem value="lighting">Lighting</SelectItem>
                  <SelectItem value="sound">Sound</SelectItem>
                  <SelectItem value="art">Art Direction</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="role"
                className="text-zinc-700 text-sm font-medium"
              >
                Primary Role Type <span className="text-red-500">*</span>
              </Label>
              <Select>
                <SelectTrigger className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:ring-1 focus:ring-[#007FFF] focus:border-[#007FFF]">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dop">Director of Photography</SelectItem>
                  <SelectItem value="cam-op">Camera Operator</SelectItem>
                  <SelectItem value="focus-puller">Focus Puller</SelectItem>
                  <SelectItem value="gaffer">Gaffer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="fullName"
                className="text-zinc-700 text-sm font-medium"
              >
                Legal / Full Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="fullName"
                placeholder="As per government ID"
                defaultValue="Rajesh Kumar"
                className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="screenName"
                className="text-zinc-700 text-sm font-medium"
              >
                Stage / Screen Name
              </Label>
              <Input
                id="screenName"
                placeholder="If different from legal name"
                className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="gender"
                className="text-zinc-700 text-sm font-medium"
              >
                Gender <span className="text-red-500">*</span>
              </Label>
              <Select>
                <SelectTrigger className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:ring-1 focus:ring-[#007FFF] focus:border-[#007FFF]">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="non-binary">Non-binary</SelectItem>
                  <SelectItem value="prefer-not-to-say">
                    Prefer not to say
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="dob"
                className="text-zinc-700 text-sm font-medium"
              >
                Date of Birth <span className="text-red-500">*</span>
              </Label>
              <Input
                id="dob"
                type="date"
                className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
              />
            </div>

            {/* Location Details in one row */}
            <div className="col-span-1 md:col-span-2 grid grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label
                  htmlFor="state"
                  className="text-zinc-700 text-sm font-medium"
                >
                  State <span className="text-red-500">*</span>
                </Label>
                <Select>
                  <SelectTrigger className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:ring-1 focus:ring-[#007FFF] focus:border-[#007FFF]">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maharashtra">Maharashtra</SelectItem>
                    <SelectItem value="delhi">Delhi</SelectItem>
                    <SelectItem value="karnataka">Karnataka</SelectItem>
                    <SelectItem value="tamil-nadu">Tamil Nadu</SelectItem>
                    <SelectItem value="telangana">Telangana</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="city"
                  className="text-zinc-700 text-sm font-medium"
                >
                  City <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="city"
                  placeholder="Enter city"
                  className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="pincode"
                  className="text-zinc-700 text-sm font-medium"
                >
                  Pin code <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="pincode"
                  placeholder="Enter pin code"
                  className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
                />
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2">
              <Label
                htmlFor="bio"
                className="text-zinc-700 text-sm font-medium flex justify-between"
              >
                <span>Professional Bio / About me</span>
                <span className="text-xs text-zinc-400 font-normal">
                  Min. 50 characters
                </span>
              </Label>
              <Textarea
                id="bio"
                placeholder="Describe your professional background, expertise, notable projects, and what you bring to productions..."
                defaultValue="Award-winning cinematographer with 12+ years of experience in feature films and web series. Specialized in natural lighting and narrative-driven cinematography."
                className="min-h-[120px] rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400 resize-none p-4 leading-relaxed"
              />
            </div>
          </div>
        </Card>

        {/* Professional Experience */}
        <Card className="p-6 rounded-xl border border-zinc-200 shadow-sm bg-white">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#007FFF]" />
              <h3 className="text-zinc-900 font-bold text-lg">
                Professional Experience & Training
              </h3>
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-100">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              Completed
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label
                  htmlFor="yearsExp"
                  className="text-zinc-700 text-sm font-medium"
                >
                  Years of Professional Experience{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="yearsExp"
                  defaultValue="8"
                  className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="expLevel"
                  className="text-zinc-700 text-sm font-medium"
                >
                  Experience Level
                </Label>
                <Select defaultValue="professional">
                  <SelectTrigger className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:ring-1 focus:ring-[#007FFF] focus:border-[#007FFF]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">
                      Beginner (0-2 years)
                    </SelectItem>
                    <SelectItem value="intermediate">
                      Intermediate (2-5 years)
                    </SelectItem>
                    <SelectItem value="professional">
                      Professional (5-10 years)
                    </SelectItem>
                    <SelectItem value="veteran">Veteran (10+ years)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-zinc-700 text-sm font-medium">
                Key Skills & Competencies
              </Label>
              <div className="flex flex-wrap gap-2">
                {[
                  "Multi-cam Setup",
                  "Low Light Cinematography",
                  "Green Screen",
                  "Drone Operation",
                  "Gimbal Work",
                ].map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-zinc-200 rounded-full text-sm text-zinc-700 shadow-sm group hover:border-zinc-300 transition-colors"
                  >
                    <span>{skill}</span>
                    <button className="text-zinc-400 hover:text-zinc-600 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., Steadicam, Underwater, High Speed, Virtual Production..."
                  className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
                />
                <Button
                  variant="outline"
                  className="h-10 w-10 p-0 rounded-lg border-zinc-200 hover:bg-zinc-50 text-zinc-600"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </div>
              <div className="space-y-2 pt-1">
                <span className="text-xs font-medium text-zinc-500">
                  Suggested Skills:
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Steadicam",
                    "Underwater Filming",
                    "High Speed",
                    "360 Video",
                    "Virtual Production",
                    "Color Grading",
                  ].map((skill) => (
                    <button
                      key={skill}
                      className="flex items-center gap-1 px-3 py-1 bg-zinc-50 border border-zinc-200 rounded-full text-xs font-medium text-zinc-600 hover:bg-white hover:border-[#007FFF] hover:text-[#007FFF] transition-all"
                    >
                      <Plus className="w-3 h-3" /> {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 p-6 space-y-6">
              <h4 className="font-semibold text-zinc-900">
                Add Education / Qualification
              </h4>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                  Type
                </Label>
                <Select defaultValue="institute">
                  <SelectTrigger className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:ring-1 focus:ring-[#007FFF] focus:border-[#007FFF]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="institute">
                      Film / Acting Institute
                    </SelectItem>
                    <SelectItem value="university">
                      University / College
                    </SelectItem>
                    <SelectItem value="workshop">
                      Workshop / Certification
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                    Institute Name
                  </Label>
                  <Input
                    placeholder="e.g., FTII, NSD"
                    className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                    Year
                  </Label>
                  <Input
                    placeholder="2015"
                    className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                  Degree / Qualification
                </Label>
                <Input
                  placeholder="e.g., Diploma in Acting"
                  className="h-10 rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400"
                />
              </div>

              <Button
                variant="ghost"
                className="w-full h-11 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-medium rounded-lg border border-zinc-200 transition-all"
              >
                <Plus className="w-4 h-4 mr-2" /> Add Education
              </Button>
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-700 text-sm font-medium">
                Workshops & Additional Training
              </Label>
              <Textarea
                placeholder="List any acting workshops, masterclasses, or specialized training programs you've attended..."
                className="min-h-[100px] rounded-lg border-zinc-200 bg-white text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400 resize-none p-4"
              />
            </div>
          </div>
        </Card>

        {/* Technical Skills & Software */}
        <Card className="p-5 rounded-xl border border-zinc-200 shadow-sm bg-white">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#007FFF]/10 flex items-center justify-center border border-[#007FFF]/20">
                <Code className="w-4 h-4 text-[#007FFF]" />
              </div>
              <h3 className="text-zinc-900 font-bold text-lg tracking-tight">
                Technical Skills & Software Proficiency
              </h3>
            </div>
          </div>

          <div className="space-y-5">
            {/* Selected Skills Tags */}
            {technicalSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                {technicalSkills.map((skill) => (
                  <div
                    key={skill}
                    className="inline-flex items-center bg-white border border-zinc-200 rounded-lg shadow-sm py-1 pl-2.5 pr-1.5 transition-all hover:border-zinc-300 hover:shadow-md group"
                  >
                    <span className="text-sm font-medium text-zinc-900 tracking-tight">
                      {skill}
                    </span>
                    <div className="h-3.5 w-px bg-zinc-200 mx-2" />
                    <button
                      onClick={() =>
                        setTechnicalSkills(
                          technicalSkills.filter((s) => s !== skill),
                        )
                      }
                      className="p-0.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-md transition-all"
                      type="button"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-5">
              {/* Clean Tabs Header */}
              <div className="border-b border-zinc-200">
                <div className="flex items-center overflow-x-auto no-scrollbar">
                  {[
                    "Video",
                    "VFX",
                    "Color",
                    "Audio",
                    "Design",
                    "Production",
                    "Camera",
                  ].map((tab, index, array) => (
                    <div key={tab} className="flex items-center shrink-0">
                      <button
                        onClick={() => setActiveTab(tab)}
                        className={`relative px-8 pb-2.5 text-sm font-semibold transition-all whitespace-nowrap ${
                          activeTab === tab
                            ? "text-[#007FFF]"
                            : "text-zinc-500 hover:text-zinc-900"
                        }`}
                      >
                        {tab}
                        {activeTab === tab && (
                          <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#007FFF] rounded-t-full" />
                        )}
                      </button>
                      {index < array.length - 1 && (
                        <div className="h-4 w-px bg-zinc-300" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Content Area */}
              <div className="min-h-[300px] animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-zinc-900 font-medium text-sm">
                    {activeTab === "Video" && "Video Editing Software"}
                    {activeTab === "VFX" && "VFX & Motion Graphics"}
                    {activeTab === "Color" && "Color Grading Tools"}
                    {activeTab === "Audio" && "Audio Production"}
                    {activeTab === "Design" && "Graphic Design Tools"}
                    {activeTab === "Production" && "Production Management"}
                    {activeTab === "Camera" && "Camera Control & Utilities"}
                  </h4>
                  <span className="text-xs text-zinc-500 bg-zinc-50 px-2 py-0.5 rounded border border-zinc-100">
                    Select all that apply
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {(activeTab === "Video"
                    ? [
                        "Adobe Premiere Pro",
                        "DaVinci Resolve",
                        "Final Cut Pro",
                        "Avid Media Composer",
                        "Sony Vegas Pro",
                        "HitFilm Pro",
                        "Lightworks",
                      ]
                    : activeTab === "VFX"
                      ? [
                          "After Effects",
                          "Nuke",
                          "Fusion",
                          "Houdini",
                          "Cinema 4D",
                          "Blender",
                          "Maya",
                          "3ds Max",
                          "ZBrush",
                          "Substance Painter",
                          "Mocha Pro",
                          "PFTrack",
                        ]
                      : activeTab === "Color"
                        ? [
                            "DaVinci Resolve",
                            "Baselight",
                            "Colorfront",
                            "Adobe SpeedGrade",
                            "FilmLight",
                          ]
                        : activeTab === "Audio"
                          ? [
                              "Pro Tools",
                              "Logic Pro",
                              "Ableton Live",
                              "FL Studio",
                              "Cubase",
                              "Nuendo",
                              "Reaper",
                              "Adobe Audition",
                              "Audacity",
                              "Studio One",
                            ]
                          : activeTab === "Design"
                            ? [
                                "Photoshop",
                                "Illustrator",
                                "InDesign",
                                "CorelDRAW",
                                "Affinity Designer",
                                "Figma",
                                "Sketch",
                                "Canva Pro",
                              ]
                            : activeTab === "Production"
                              ? [
                                  "Movie Magic Scheduling",
                                  "Movie Magic Budgeting",
                                  "StudioBinder",
                                  "Celtx",
                                  "Shot Lister",
                                  "Shotgun",
                                  "Frame.io",
                                  "Monday.com",
                                ]
                              : activeTab === "Camera"
                                ? [
                                    "Capture One",
                                    "Lightroom",
                                    "Camera Raw",
                                    "ARRI Camera Control",
                                    "RED Control",
                                    "Pomfort Livegrade",
                                  ]
                                : []
                  ).map((software) => (
                    <label
                      key={software}
                      className={`relative flex items-center justify-between p-2 pl-3 rounded-lg border transition-all cursor-pointer select-none group ${
                        technicalSkills.includes(software)
                          ? "border-zinc-300 bg-zinc-50 shadow-sm"
                          : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm"
                      }`}
                    >
                      <span className="text-sm font-medium text-zinc-900 tracking-tight">
                        {software}
                      </span>
                      <div className="flex items-center">
                        <div className="h-3.5 w-px bg-zinc-200 mx-2" />
                        <input
                          type="checkbox"
                          checked={technicalSkills.includes(software)}
                          onChange={() =>
                            technicalSkills.includes(software)
                              ? setTechnicalSkills(
                                  technicalSkills.filter((s) => s !== software),
                                )
                              : setTechnicalSkills([
                                  ...technicalSkills,
                                  software,
                                ])
                          }
                          className="peer w-4 h-4 rounded border-zinc-300 text-[#007FFF] focus:ring-[#007FFF] focus:ring-offset-0 accent-[#007FFF] transition-all cursor-pointer"
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Additional Software */}
              <div className="pt-4 border-t border-zinc-100">
                <Label className="text-zinc-600 font-medium text-xs uppercase tracking-wider mb-2 block">
                  Add Other Software
                </Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Type software name and press Enter..."
                    value={newTechnicalSkill}
                    onChange={(e) => setNewTechnicalSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTechnicalSkill();
                      }
                    }}
                    className="h-10 rounded-lg border-zinc-200 bg-white focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400 shadow-sm"
                  />
                  <Button
                    onClick={addTechnicalSkill}
                    className="h-10 w-10 shrink-0 rounded-lg bg-[#007FFF] hover:bg-blue-600 text-white p-0 flex items-center justify-center shadow-sm"
                  >
                    <Plus className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Software Proficiency Note */}
              <div className="bg-blue-50/50 rounded-lg border border-blue-100 p-3 flex items-start gap-2.5">
                <div className="bg-blue-100 rounded-full p-1 mt-0.5">
                  <Code className="w-3.5 h-3.5 text-[#007FFF]" />
                </div>
                <div>
                  <h5 className="text-[#007FFF] font-medium text-xs uppercase tracking-wide mb-0.5">
                    Software Proficiency
                  </h5>
                  <p className="text-blue-700/80 text-sm leading-relaxed">
                    Select the software tools you are comfortable using in a
                    professional environment. You can list your physical
                    equipment inventory in the next section.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Equipment Owned */}
        <Card className="p-5 rounded-xl border border-zinc-200 shadow-sm bg-white">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#007FFF]/10 flex items-center justify-center border border-[#007FFF]/20">
                <Settings className="w-4 h-4 text-[#007FFF]" />
              </div>
              <h3 className="text-zinc-900 font-bold text-lg tracking-tight">
                Equipment & Gear Operation
              </h3>
            </div>
          </div>

          <div className="space-y-6">
            {/* Selected Equipment Tags */}
            {equipment.length > 0 && (
              <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                {equipment.map((eq) => (
                  <div
                    key={eq}
                    className="inline-flex items-center bg-white border border-zinc-200 rounded-lg shadow-sm py-1 pl-2.5 pr-1.5 transition-all hover:border-zinc-300 hover:shadow-md group"
                  >
                    <span className="text-sm font-medium text-zinc-900 tracking-tight">
                      {eq}
                    </span>
                    <div className="h-3.5 w-px bg-zinc-200 mx-2" />
                    <button
                      onClick={() => removeEquipment(eq)}
                      className="p-0.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-md transition-all"
                      type="button"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-5">
              {/* Equipment Tabs */}
              <div className="border-b border-zinc-200">
                <div className="flex items-center overflow-x-auto no-scrollbar">
                  {["Camera", "Lenses", "Lighting", "Specialized"].map(
                    (tab, index, array) => (
                      <div key={tab} className="flex items-center shrink-0">
                        <button
                          onClick={() => setActiveEquipmentTab(tab)}
                          className={`relative px-8 pb-2.5 text-sm font-semibold transition-all whitespace-nowrap ${
                            activeEquipmentTab === tab
                              ? "text-[#007FFF]"
                              : "text-zinc-500 hover:text-zinc-900"
                          }`}
                        >
                          {tab === "Camera" && "Camera Systems"}
                          {tab === "Lenses" && "Lenses & Optics"}
                          {tab === "Lighting" && "Lighting & Grip"}
                          {tab === "Specialized" && "Specialized Gear"}
                          {activeEquipmentTab === tab && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#007FFF] rounded-t-full" />
                          )}
                        </button>
                        {index < array.length - 1 && (
                          <div className="h-4 w-px bg-zinc-300" />
                        )}
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Content Area */}
              <div className="min-h-[300px] animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-zinc-900 font-medium text-sm">
                    {activeEquipmentTab === "Camera" &&
                      "Professional Camera Systems"}
                    {activeEquipmentTab === "Lenses" &&
                      "Cinema Lenses & Optics"}
                    {activeEquipmentTab === "Lighting" &&
                      "Professional Lighting & Grip"}
                    {activeEquipmentTab === "Specialized" &&
                      "Specialized Equipment Operation"}
                  </h4>
                  <span className="text-xs text-zinc-500 bg-zinc-50 px-2 py-0.5 rounded border border-zinc-100">
                    Select all that apply
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {(activeEquipmentTab === "Camera"
                    ? [
                        "ARRI Alexa Mini / Mini LF",
                        "RED V-Raptor / Komodo",
                        "Sony Venice 1/2",
                        "Sony FX9 / FX6",
                        "Blackmagic URSA 12K",
                        "Canon C500 / C300",
                        "Panavision DXL2",
                        "IMAX Cameras",
                      ]
                    : activeEquipmentTab === "Lenses"
                      ? [
                          "Cooke S4/i & Panchro",
                          "ARRI Master / Ultra Primes",
                          "Zeiss Supreme / CP.3",
                          "Angenieux Optimo Zooms",
                          "Atlas Orion Anamorphic",
                          "Kowa Anamorphic",
                          "Leica Summilux-C",
                          "Fujinon Premista",
                        ]
                      : activeEquipmentTab === "Lighting"
                        ? [
                            "ARRI SkyPanel S60-C",
                            "Aputure LS 1200d Pro",
                            "Astera Titan Tube Set",
                            "Kino Flo Select 30",
                            "OConnor 2575 Head",
                            "Sachtler V20",
                            "EasyRig Vario 5",
                            "DJI Ronin 2",
                          ]
                        : activeEquipmentTab === "Specialized"
                          ? [
                              "Steadicam / Trinity",
                              "Technocrane / Jib",
                              "Russian Arm / Motocrane",
                              "DJI Ronin 2 / Movi Pro",
                              "Underwater Housing",
                              "Drone / Aerial Systems",
                              "Motion Control (Bolt)",
                              "3D / VR Rigs",
                            ]
                          : []
                  ).map((item) => (
                    <label
                      key={item}
                      className={`relative flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer select-none group ${
                        equipment.includes(item)
                          ? "border-[#007FFF] bg-[#007FFF]/5 shadow-sm"
                          : "border-zinc-200 bg-white hover:border-[#007FFF] hover:shadow-sm"
                      }`}
                    >
                      <span className="text-sm font-semibold text-zinc-900">
                        {item}
                      </span>
                      <input
                        type="checkbox"
                        checked={equipment.includes(item)}
                        onChange={() =>
                          equipment.includes(item)
                            ? removeEquipment(item)
                            : setEquipment([...equipment, item])
                        }
                        className="w-5 h-5 rounded-md border-zinc-300 text-[#007FFF] focus:ring-[#007FFF] focus:ring-offset-0 accent-[#007FFF] transition-all cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Additional Equipment Input */}
            <div className="pt-4 border-t border-zinc-100">
              <Label className="text-zinc-600 font-medium text-xs uppercase tracking-wider mb-2 block">
                Add Other Equipment Proficiency
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Type equipment name and press Enter..."
                  value={newEquipment}
                  onChange={(e) => setNewEquipment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addEquipment();
                    }
                  }}
                  className="h-10 rounded-lg border-zinc-200 bg-white focus:border-[#007FFF] focus:ring-1 focus:ring-[#007FFF] transition-all placeholder:text-zinc-400 shadow-sm"
                />
                <Button
                  onClick={addEquipment}
                  className="h-10 w-10 shrink-0 rounded-lg bg-[#007FFF] hover:bg-blue-600 text-white p-0 flex items-center justify-center shadow-sm"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </div>
              <div className="bg-blue-50/50 rounded-lg border border-blue-100 p-3 flex items-start gap-2.5 mt-4">
                <div className="bg-blue-100 rounded-full p-1 mt-0.5">
                  <Settings className="w-3.5 h-3.5 text-[#007FFF]" />
                </div>
                <div>
                  <h5 className="text-[#007FFF] font-medium text-xs uppercase tracking-wide mb-0.5">
                    Equipment Proficiency
                  </h5>
                  <p className="text-blue-700/80 text-sm leading-relaxed">
                    Select the professional gear you are certified to operate.
                    This helps productions match you with the right technical
                    requirements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Education & Training */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Education & Training
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="institution"
                  className="text-[#374151] text-sm font-medium"
                >
                  Film School / Institution
                </Label>
                <Input
                  id="institution"
                  placeholder="e.g., FTII, Whistling Woods, Satyajit Ray Film Institute"
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="degree"
                  className="text-[#374151] text-sm font-medium"
                >
                  Degree / Qualification
                </Label>
                <Input
                  id="degree"
                  placeholder="e.g., BFA in Cinematography, Diploma"
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="graduationYear"
                  className="text-[#374151] text-sm font-medium"
                >
                  Graduation Year
                </Label>
                <Input
                  id="graduationYear"
                  type="number"
                  placeholder="2012"
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="otherEducation"
                  className="text-[#374151] text-sm font-medium"
                >
                  Other Education
                </Label>
                <Input
                  id="otherEducation"
                  placeholder="e.g., B.Tech, MBA"
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="workshops"
                className="text-[#374151] text-sm font-medium"
              >
                Workshops & Specialized Training
              </Label>
              <Textarea
                id="workshops"
                placeholder="List any professional workshops, masterclasses, or specialized training programs..."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>
          </div>
        </Card>

        {/* Certifications & Licenses */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Certifications & Licenses
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Professional Certifications
              </Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {certifications.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FEF3C7] text-[#D97706] rounded-lg text-sm font-medium"
                  >
                    {cert}
                    <button
                      onClick={() => removeCertification(cert)}
                      className="hover:text-[#B45309]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newCertification}
                  onChange={(e) => setNewCertification(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" &&
                    (e.preventDefault(), addCertification())
                  }
                  placeholder="e.g., Drone License, Electrical Safety, Adobe Certified Professional..."
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
                <Button
                  onClick={addCertification}
                  variant="outline"
                  className="rounded-lg border-[#E5E7EB] h-11 px-4"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="drivingLicense"
                  className="text-[#374151] text-sm font-medium"
                >
                  Driving License
                </Label>
                <Select defaultValue="yes">
                  <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes - Valid</SelectItem>
                    <SelectItem value="heavy">
                      Yes - Including heavy vehicles
                    </SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="passport"
                  className="text-[#374151] text-sm font-medium"
                >
                  Passport
                </Label>
                <Select defaultValue="yes">
                  <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes - Valid</SelectItem>
                    <SelectItem value="expired">Yes - Expired</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </Card>

        {/* Languages */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Languages
            </h3>
          </div>
          <div className="space-y-2">
            <Label className="text-[#374151] text-sm font-medium">
              Languages Spoken
            </Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {languages.map((lang) => (
                <span
                  key={lang}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#F0FDF4] text-[#16A34A] rounded-lg text-sm font-medium"
                >
                  {lang}
                  <button
                    onClick={() => removeLanguage(lang)}
                    className="hover:text-[#15803D]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newLanguage}
                onChange={(e) => setNewLanguage(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), addLanguage())
                }
                placeholder="Add language (useful for international productions)..."
                className="rounded-lg border-[#E5E7EB] h-11"
              />
              <Button
                onClick={addLanguage}
                variant="outline"
                className="rounded-lg border-[#E5E7EB] h-11 px-4"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Union & Memberships */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Union & Industry Memberships
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="unionMembership"
                className="text-[#374151] text-sm font-medium"
              >
                Union Membership
              </Label>
              <Select defaultValue="fwice">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not a member</SelectItem>
                  <SelectItem value="fwice">
                    FWICE (Federation of Western India Cine Employees)
                  </SelectItem>
                  <SelectItem value="iftda">
                    IFTDA (Film & TV Directors Association)
                  </SelectItem>
                  <SelectItem value="impaa">
                    IMPAA (Indian Motion Picture Producers Association)
                  </SelectItem>
                  <SelectItem value="isg">
                    Indian Society of Cinematographers
                  </SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="membershipId"
                className="text-[#374151] text-sm font-medium"
              >
                Membership ID
              </Label>
              <Input
                id="membershipId"
                placeholder="Enter membership ID"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label
                htmlFor="otherMemberships"
                className="text-[#374151] text-sm font-medium"
              >
                Other Professional Memberships
              </Label>
              <Textarea
                id="otherMemberships"
                placeholder="List any other industry associations, guilds, or professional bodies..."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>
          </div>
        </Card>

        {/* Social & Portfolio Links */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Portfolio & Online Presence
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="website"
                className="text-[#374151] text-sm font-medium"
              >
                Personal Website / Portfolio *
              </Label>
              <Input
                id="website"
                placeholder="https://yourwebsite.com"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="vimeo"
                className="text-[#374151] text-sm font-medium"
              >
                Vimeo Portfolio
              </Label>
              <Input
                id="vimeo"
                placeholder="Vimeo profile URL"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="behance"
                className="text-[#374151] text-sm font-medium"
              >
                Behance Portfolio
              </Label>
              <Input
                id="behance"
                placeholder="Behance profile URL"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="imdb"
                className="text-[#374151] text-sm font-medium"
              >
                IMDb Profile
              </Label>
              <Input
                id="imdb"
                placeholder="IMDb profile URL"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="linkedin"
                className="text-[#374151] text-sm font-medium"
              >
                LinkedIn
              </Label>
              <Input
                id="linkedin"
                placeholder="Profile URL"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="instagram"
                className="text-[#374151] text-sm font-medium"
              >
                Instagram
              </Label>
              <Input
                id="instagram"
                placeholder="@username or profile URL"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="youtube"
                className="text-[#374151] text-sm font-medium"
              >
                YouTube Channel
              </Label>
              <Input
                id="youtube"
                placeholder="Channel URL"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="showreel"
                className="text-[#374151] text-sm font-medium"
              >
                Showreel / Demo Reel URL *
              </Label>
              <Input
                id="showreel"
                placeholder="Your best work compilation"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>
          </div>
        </Card>

        {/* Documents */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Documents & Portfolio Samples
          </h3>
          <div className="space-y-4">
            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">
                Resume / CV *
              </Label>
              <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-6 text-center hover:border-[#4880FF] transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
                <p className="text-[#111827] text-sm font-medium mb-1">
                  Upload Professional Resume
                </p>
                <p className="text-xs text-[#6B7280]">
                  PDF, DOC, DOCX up to 10MB
                </p>
              </div>
            </div>

            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">
                Portfolio Samples / Work Examples (up to 10)
              </Label>
              <div className="grid grid-cols-5 gap-3">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                  <div
                    key={i}
                    className="aspect-video border-2 border-dashed border-[#E5E7EB] rounded-lg flex items-center justify-center hover:border-[#4880FF] transition-colors cursor-pointer"
                  >
                    <Camera className="w-6 h-6 text-[#9CA3AF]" />
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#6B7280] mt-2">
                JPG, PNG, PDF up to 10MB each. Include stills, screenshots, or
                samples of your work
              </p>
            </div>

            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">
                Certificates & Licenses
              </Label>
              <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-6 text-center hover:border-[#4880FF] transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
                <p className="text-[#111827] text-sm font-medium mb-1">
                  Upload Certifications
                </p>
                <p className="text-xs text-[#6B7280]">
                  PDF, JPG, PNG up to 5MB each
                </p>
              </div>
            </div>

            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">
                ID Proof / Government Document
              </Label>
              <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-6 text-center hover:border-[#4880FF] transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
                <p className="text-[#111827] text-sm font-medium mb-1">
                  Upload ID (Aadhaar, Passport, Driving License)
                </p>
                <p className="text-xs text-[#6B7280]">
                  PDF, JPG, PNG up to 5MB (will be kept confidential)
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Right Column - Profile Photo & Quick Info */}
      <div className="col-span-1 space-y-6">
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm sticky top-6">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Profile Photo
          </h3>
          <div className="flex flex-col items-center">
            <div className="w-40 h-40 rounded-full bg-[#E5E7EB] mb-4 overflow-hidden border-4 border-white shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop"
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <Button
              variant="outline"
              className="rounded-lg border-[#E5E7EB] mb-2 w-full h-11 font-semibold"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Photo
            </Button>
            <p className="text-xs text-[#6B7280] text-center">
              JPG, PNG up to 5MB
              <br />
              Professional photo recommended
            </p>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Profile Completion
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[#6B7280]">Overall Progress</span>
                <span className="text-[#4880FF] font-semibold">70%</span>
              </div>
              <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                <div
                  className="bg-[#4880FF] h-2 rounded-full"
                  style={{ width: "70%" }}
                ></div>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E5E7EB] space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">✓ Basic Info</span>
                <span className="text-[#10B981] font-medium">Complete</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">✓ Skills & Equipment</span>
                <span className="text-[#10B981] font-medium">Complete</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">○ Portfolio Samples</span>
                <span className="text-[#F59E0B] font-medium">Pending</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">○ Demo Reel</span>
                <span className="text-[#F59E0B] font-medium">Pending</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">○ Project History</span>
                <span className="text-[#F59E0B] font-medium">Pending</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-3">
            Profile Visibility
          </h3>
          <div className="space-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-[#E5E7EB] w-4 h-4"
              />
              <span className="text-[#374151] text-sm">
                Visible to producers
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-[#E5E7EB] w-4 h-4"
              />
              <span className="text-[#374151] text-sm">
                Available for new projects
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-[#E5E7EB] w-4 h-4"
              />
              <span className="text-[#374151] text-sm">
                Open to freelance work
              </span>
            </label>
          </div>
        </Card>
      </div>
    </div>
  );
}
