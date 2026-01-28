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
import { Upload, X } from "lucide-react";
import { useState } from "react";

export function EditProfile() {
  const [skills, setSkills] = useState(["Acting", "Voice Over", "Dance"]);
  const [newSkill, setNewSkill] = useState("");

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left Column - Form Fields */}
      <div className="col-span-2 space-y-6">
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="fullName"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Full Name
              </Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                defaultValue="Jane Doe"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="stageName"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Stage Name
              </Label>
              <Input
                id="stageName"
                placeholder="Screen name"
                defaultValue="JD Star"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label
                htmlFor="bio"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Bio
              </Label>
              <Textarea
                id="bio"
                placeholder="Tell us about yourself..."
                defaultValue="Experienced actor with 5+ years in film and television production."
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB] min-h-[100px]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="role"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Primary Role
              </Label>
              <Select defaultValue="actor">
                <SelectTrigger className="rounded-md border-[#E5E7EB]">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="actor">Actor</SelectItem>
                  <SelectItem value="director">Director</SelectItem>
                  <SelectItem value="producer">Producer</SelectItem>
                  <SelectItem value="cinematographer">
                    Cinematographer
                  </SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="writer">Writer</SelectItem>
                  <SelectItem value="crew">Crew Member</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="experience"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Experience (Years)
              </Label>
              <Input
                id="experience"
                type="number"
                placeholder="5"
                defaultValue="5"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Skills
              </Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-[#EFF6FF] text-[#1E40AF] rounded-full text-sm"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      className="hover:text-[#1E40AF]/70"
                    >
                      <X className="w-3 h-3" />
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
                  placeholder="Add a skill..."
                  className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
                />
                <Button
                  onClick={addSkill}
                  variant="outline"
                  className="rounded-lg border-[#E5E7EB]"
                >
                  Add
                </Button>
              </div>
            </div>

            <div className="col-span-2 space-y-2">
              <Label
                htmlFor="location"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Location
              </Label>
              <Select defaultValue="mumbai">
                <SelectTrigger className="rounded-md border-[#E5E7EB]">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mumbai">Mumbai, India</SelectItem>
                  <SelectItem value="delhi">Delhi, India</SelectItem>
                  <SelectItem value="bangalore">Bangalore, India</SelectItem>
                  <SelectItem value="chennai">Chennai, India</SelectItem>
                  <SelectItem value="kolkata">Kolkata, India</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3
            className="text-[#111827] mb-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Social Links
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="instagram"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Instagram
              </Label>
              <Input
                id="instagram"
                placeholder="@username"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="imdb"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                IMDb
              </Label>
              <Input
                id="imdb"
                placeholder="IMDb profile URL"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="youtube"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                YouTube
              </Label>
              <Input
                id="youtube"
                placeholder="Channel URL"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="linkedin"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                LinkedIn
              </Label>
              <Input
                id="linkedin"
                placeholder="Profile URL"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <Label
            htmlFor="resume"
            className="text-[#111827] mb-3 block"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Resume
          </Label>
          <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-6 text-center hover:border-[#2563EB] transition-colors cursor-pointer">
            <Upload className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
            <p
              className="text-[#111827] mb-1"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Upload Resume
            </p>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              PDF, DOC, DOCX up to 10MB
            </p>
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button
            className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg px-6"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Save Changes
          </Button>
          <Button
            variant="ghost"
            className="text-[#6B7280] hover:text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Cancel
          </Button>
        </div>
      </div>

      {/* Right Column - Profile Photo */}
      <div className="col-span-1">
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3
            className="text-[#111827] mb-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Profile Photo
          </h3>
          <div className="flex flex-col items-center">
            <div className="w-32 h-32 rounded-full bg-[#E5E7EB] mb-4 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop"
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <Button
              variant="outline"
              className="rounded-lg border-[#E5E7EB] mb-2 w-full"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Photo
            </Button>
            <p
              className="text-xs text-[#6B7280] text-center"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              JPG, PNG up to 5MB
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
