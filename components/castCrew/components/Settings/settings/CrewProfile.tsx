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
import { Upload, X, Plus, Briefcase, Award, Wrench } from "lucide-react";
import { useState } from "react";

export function CrewProfile() {
  const [skills, setSkills] = useState([
    "Color Grading",
    "Premiere Pro",
    "Avid Media Composer",
  ]);
  const [newSkill, setNewSkill] = useState("");
  const [equipment, setEquipment] = useState([
    "Canon C300",
    "DJI Ronin",
    "Sennheiser Wireless Mics",
  ]);
  const [newEquipment, setNewEquipment] = useState("");
  const [software, setSoftware] = useState([
    "DaVinci Resolve",
    "After Effects",
    "Pro Tools",
  ]);
  const [newSoftware, setNewSoftware] = useState("");

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) =>
    setSkills(skills.filter((s) => s !== skill));

  const addEquipment = () => {
    if (newEquipment.trim() && !equipment.includes(newEquipment.trim())) {
      setEquipment([...equipment, newEquipment.trim()]);
      setNewEquipment("");
    }
  };

  const removeEquipment = (item: string) =>
    setEquipment(equipment.filter((e) => e !== item));

  const addSoftware = () => {
    if (newSoftware.trim() && !software.includes(newSoftware.trim())) {
      setSoftware([...software, newSoftware.trim()]);
      setNewSoftware("");
    }
  };

  const removeSoftware = (item: string) =>
    setSoftware(software.filter((s) => s !== item));

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left & Middle Columns - Form Fields */}
      <div className="col-span-2 space-y-6">
        {/* Basic Information */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Briefcase className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Basic Information
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="fullName"
                className="text-[#374151] text-sm font-medium"
              >
                Full Name *
              </Label>
              <Input
                id="fullName"
                placeholder="Full legal name"
                defaultValue="Rahul Verma"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="professionalName"
                className="text-[#374151] text-sm font-medium"
              >
                Professional Name
              </Label>
              <Input
                id="professionalName"
                placeholder="Credit name"
                defaultValue="Rahul V"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-[#374151] text-sm font-medium"
              >
                Email *
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                defaultValue="rahul@example.com"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="phone"
                className="text-[#374151] text-sm font-medium"
              >
                Phone Number *
              </Label>
              <Input
                id="phone"
                placeholder="+91 98765 43210"
                defaultValue="+91 98765 43210"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label
                htmlFor="bio"
                className="text-[#374151] text-sm font-medium"
              >
                Professional Bio
              </Label>
              <Textarea
                id="bio"
                placeholder="Describe your experience, specializations, and notable projects..."
                defaultValue="Award-winning cinematographer with 12+ years experience in feature films and commercials. Specialized in natural lighting and documentary-style coverage."
                className="rounded-lg border-[#E5E7EB] min-h-[100px]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="location"
                className="text-[#374151] text-sm font-medium"
              >
                Current Location *
              </Label>
              <Select defaultValue="mumbai">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mumbai">Mumbai, India</SelectItem>
                  <SelectItem value="delhi">Delhi, India</SelectItem>
                  <SelectItem value="bangalore">Bangalore, India</SelectItem>
                  <SelectItem value="chennai">Chennai, India</SelectItem>
                  <SelectItem value="kolkata">Kolkata, India</SelectItem>
                  <SelectItem value="hyderabad">Hyderabad, India</SelectItem>
                  <SelectItem value="pune">Pune, India</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="willingToTravel"
                className="text-[#374151] text-sm font-medium"
              >
                Willing to Travel?
              </Label>
              <Select defaultValue="yes">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">
                    Yes - Domestic & International
                  </SelectItem>
                  <SelectItem value="domestic">Domestic Only</SelectItem>
                  <SelectItem value="local">Local Only</SelectItem>
                  <SelectItem value="depends">Depends on project</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Department & Role */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Department & Role Specialization
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="department"
                className="text-[#374151] text-sm font-medium"
              >
                Primary Department *
              </Label>
              <Select defaultValue="camera">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="camera">Camera Department</SelectItem>
                  <SelectItem value="sound">Sound Department</SelectItem>
                  <SelectItem value="lighting">Lighting / Grip</SelectItem>
                  <SelectItem value="art">Art Department</SelectItem>
                  <SelectItem value="vfx">VFX / Post-Production</SelectItem>
                  <SelectItem value="editing">Editing</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                  <SelectItem value="costume">Costume / Wardrobe</SelectItem>
                  <SelectItem value="makeup">Makeup / Hair</SelectItem>
                  <SelectItem value="direction">Direction</SelectItem>
                  <SelectItem value="ad">Assistant Direction</SelectItem>
                  <SelectItem value="writing">Writing / Script</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="role"
                className="text-[#374151] text-sm font-medium"
              >
                Specific Role *
              </Label>
              <Select defaultValue="dop">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dop">Director of Photography</SelectItem>
                  <SelectItem value="camera-operator">
                    Camera Operator
                  </SelectItem>
                  <SelectItem value="focus-puller">
                    Focus Puller / 1st AC
                  </SelectItem>
                  <SelectItem value="steadicam">Steadicam Operator</SelectItem>
                  <SelectItem value="dit">
                    DIT (Digital Imaging Tech)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="experience"
                className="text-[#374151] text-sm font-medium"
              >
                Years of Experience
              </Label>
              <Input
                id="experience"
                type="number"
                placeholder="5"
                defaultValue="12"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="availability"
                className="text-[#374151] text-sm font-medium"
              >
                Current Availability
              </Label>
              <Select defaultValue="available">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">
                    Available Immediately
                  </SelectItem>
                  <SelectItem value="2weeks">Available in 2 weeks</SelectItem>
                  <SelectItem value="1month">Available in 1 month</SelectItem>
                  <SelectItem value="booked">Currently Booked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Education & Qualifications */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Education & Qualifications
            </h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="highestDegree"
                  className="text-[#374151] text-sm font-medium"
                >
                  Highest Degree
                </Label>
                <Select defaultValue="bachelors">
                  <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high-school">High School</SelectItem>
                    <SelectItem value="diploma">Diploma</SelectItem>
                    <SelectItem value="bachelors">Bachelor's Degree</SelectItem>
                    <SelectItem value="masters">Master's Degree</SelectItem>
                    <SelectItem value="phd">PhD / Doctorate</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="fieldOfStudy"
                  className="text-[#374151] text-sm font-medium"
                >
                  Field of Study
                </Label>
                <Input
                  id="fieldOfStudy"
                  placeholder="e.g., Cinematography, Film Studies"
                  defaultValue="Cinematography"
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="institution"
                  className="text-[#374151] text-sm font-medium"
                >
                  Institution / Film School
                </Label>
                <Input
                  id="institution"
                  placeholder="e.g., FTII, SRFTI, NID"
                  defaultValue="FTII Pune"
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
                  placeholder="2015"
                  defaultValue="2015"
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="certifications"
                className="text-[#374151] text-sm font-medium"
              >
                Certifications & Training Programs
              </Label>
              <Textarea
                id="certifications"
                placeholder="List any relevant certifications, workshops, or specialized training (e.g., RED Camera Certification, Arri Training, Safety Certifications)..."
                defaultValue="- RED Camera Certified Operator (2020)&#10;- Arri Alexa Advanced Workshop (2019)&#10;- Drone Pilot License - DGCA Approved (2021)"
                className="rounded-lg border-[#E5E7EB] min-h-[100px]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="awards"
                className="text-[#374151] text-sm font-medium"
              >
                Awards & Recognition
              </Label>
              <Textarea
                id="awards"
                placeholder="List any industry awards, festival recognitions, or notable achievements..."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>
          </div>
        </Card>

        {/* Technical Skills */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Wrench className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Technical Skills & Expertise
            </h3>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Specialized Skills
              </Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#EEF2FF] text-[#4880FF] rounded-lg text-sm font-medium"
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      className="hover:text-[#3D6FE6]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addSkill())
                  }
                  placeholder="Add technical skill or specialization..."
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
                <Button
                  onClick={addSkill}
                  variant="outline"
                  className="rounded-lg border-[#E5E7EB] h-11 px-4"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Software Proficiency
              </Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {software.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#F0FDF4] text-[#16A34A] rounded-lg text-sm font-medium"
                  >
                    {item}
                    <button
                      onClick={() => removeSoftware(item)}
                      className="hover:text-[#15803D]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newSoftware}
                  onChange={(e) => setNewSoftware(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addSoftware())
                  }
                  placeholder="Add software (e.g., Final Cut Pro, Maya, Unreal Engine)..."
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
                <Button
                  onClick={addSoftware}
                  variant="outline"
                  className="rounded-lg border-[#E5E7EB] h-11 px-4"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Equipment Owned
              </Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {equipment.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FEF3C7] text-[#D97706] rounded-lg text-sm font-medium"
                  >
                    {item}
                    <button
                      onClick={() => removeEquipment(item)}
                      className="hover:text-[#B45309]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newEquipment}
                  onChange={(e) => setNewEquipment(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addEquipment())
                  }
                  placeholder="Add owned equipment..."
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
                <Button
                  onClick={addEquipment}
                  variant="outline"
                  className="rounded-lg border-[#E5E7EB] h-11 px-4"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-[#6B7280]">
                List cameras, lenses, lighting, audio, or other professional
                gear you own
              </p>
            </div>
          </div>
        </Card>

        {/* Previous Work & Credits */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Previous Work & Credits
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="notableProjects"
                className="text-[#374151] text-sm font-medium"
              >
                Notable Projects
              </Label>
              <Textarea
                id="notableProjects"
                placeholder="List major films, shows, or productions you've worked on with your role..."
                defaultValue="- Cinematographer - 'Mumbai Diaries' (Web Series, Amazon Prime)&#10;- DOP - 'Rang De' (Feature Film, Theatrical Release)&#10;- Camera Operator - 'The Family Man S2' (Web Series)"
                className="rounded-lg border-[#E5E7EB] min-h-[120px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="projectTypes"
                  className="text-[#374151] text-sm font-medium"
                >
                  Experience in Project Types
                </Label>
                <div className="space-y-2">
                  {[
                    "Feature Films",
                    "Web Series",
                    "Commercials",
                    "Music Videos",
                    "Documentaries",
                    "Short Films",
                  ].map((type) => (
                    <label
                      key={type}
                      className="flex items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        className="rounded border-[#E5E7EB]"
                        defaultChecked={[
                          "Feature Films",
                          "Web Series",
                          "Commercials",
                        ].includes(type)}
                      />
                      <span className="text-[#374151]">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="genres"
                  className="text-[#374151] text-sm font-medium"
                >
                  Genre Experience
                </Label>
                <div className="space-y-2">
                  {[
                    "Drama",
                    "Action",
                    "Comedy",
                    "Thriller",
                    "Horror",
                    "Documentary",
                  ].map((genre) => (
                    <label
                      key={genre}
                      className="flex items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        className="rounded border-[#E5E7EB]"
                        defaultChecked={[
                          "Drama",
                          "Action",
                          "Documentary",
                        ].includes(genre)}
                      />
                      <span className="text-[#374151]">{genre}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Union & Memberships */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Union & Industry Memberships
          </h3>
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
                  <SelectItem value="isc">
                    ISC (Indian Society of Cinematographers)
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
                placeholder="Enter ID"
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
                placeholder="List any other industry associations, guilds, or professional organizations..."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>
          </div>
        </Card>

        {/* Portfolio & Links */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Portfolio & Professional Links
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="website"
                className="text-[#374151] text-sm font-medium"
              >
                Portfolio Website
              </Label>
              <Input
                id="website"
                placeholder="https://yourportfolio.com"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="vimeo"
                className="text-[#374151] text-sm font-medium"
              >
                Vimeo / ShowReel
              </Label>
              <Input
                id="vimeo"
                placeholder="Vimeo profile or reel URL"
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
                placeholder="LinkedIn profile URL"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="instagram"
                className="text-[#374151] text-sm font-medium"
              >
                Instagram (BTS/Work)
              </Label>
              <Input
                id="instagram"
                placeholder="@username"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="behance"
                className="text-[#374151] text-sm font-medium"
              >
                Behance / Dribbble
              </Label>
              <Input
                id="behance"
                placeholder="Portfolio URL"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>
          </div>
        </Card>

        {/* Documents */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Documents & Work Samples
          </h3>
          <div className="space-y-4">
            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">
                Resume / CV
              </Label>
              <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-4 text-center hover:border-[#4880FF] transition-colors cursor-pointer">
                <Upload className="w-6 h-6 text-[#6B7280] mx-auto mb-2" />
                <p className="text-[#111827] text-sm font-medium mb-1">
                  Upload Resume
                </p>
                <p className="text-xs text-[#6B7280]">
                  PDF, DOC, DOCX up to 10MB
                </p>
              </div>
            </div>

            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">
                Work Samples / Portfolio PDF
              </Label>
              <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-4 text-center hover:border-[#4880FF] transition-colors cursor-pointer">
                <Upload className="w-6 h-6 text-[#6B7280] mx-auto mb-2" />
                <p className="text-[#111827] text-sm font-medium mb-1">
                  Upload Portfolio
                </p>
                <p className="text-xs text-[#6B7280]">PDF up to 25MB</p>
              </div>
            </div>

            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">
                Certifications (Optional)
              </Label>
              <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-4 text-center hover:border-[#4880FF] transition-colors cursor-pointer">
                <Upload className="w-6 h-6 text-[#6B7280] mx-auto mb-2" />
                <p className="text-[#111827] text-sm font-medium mb-1">
                  Upload Certificates
                </p>
                <p className="text-xs text-[#6B7280]">
                  PDF, JPG, PNG up to 10MB each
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
              Professional headshot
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
                <span className="text-[#4880FF] font-semibold">85%</span>
              </div>
              <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                <div
                  className="bg-[#4880FF] h-2 rounded-full"
                  style={{ width: "85%" }}
                ></div>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E5E7EB] space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">✓ Basic Info</span>
                <span className="text-[#10B981] font-medium">Complete</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">✓ Qualifications</span>
                <span className="text-[#10B981] font-medium">Complete</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">✓ Skills & Equipment</span>
                <span className="text-[#10B981] font-medium">Complete</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">○ Portfolio Upload</span>
                <span className="text-[#F59E0B] font-medium">Pending</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-3">
            Quick Stats
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Total Projects</span>
              <span className="text-[#111827] font-semibold">47</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Feature Films</span>
              <span className="text-[#111827] font-semibold">12</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Web Series</span>
              <span className="text-[#111827] font-semibold">8</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Commercials</span>
              <span className="text-[#111827] font-semibold">27</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
