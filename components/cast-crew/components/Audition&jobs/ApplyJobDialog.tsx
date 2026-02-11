import { useEffect, useState } from "react";
import { Button } from "../../ui/button";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import { motion } from "motion/react";
import {
  Calendar,
  Camera,
  CheckCircle,
  FileText,
  Info,
  LinkIcon,
  MapPin,
  Upload,
  User,
  Video,
} from "lucide-react";
import { Badge } from "../../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { api } from "@/shared/lib/api/client";
import Image from "next/image";

interface ApplyJobDialogProps {
  role: any;
  job: any;
  profile: any;
  onClose?: () => void;
}

export function ApplyJobDialog({
  role,
  job,
  profile,
  onClose,
}: ApplyJobDialogProps) {
  const [step, setStep] = useState<"form" | "submitting" | "success">("form");
  const [mediaType, setMediaType] = useState<"upload" | "link">("upload");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [locationRequirement, setLocationRequirement] = useState(true);
  const [scheduleAvailable, setScheduleAvailable] = useState(true);

  console.log("PROFILE", role);

  const handleSubmit = async () => {
    try {
      setStep("submitting");

      const formData = new FormData();

      formData.append("audition_role", role.id);
      formData.append("note", note);
      formData.append("location_requirement", String(locationRequirement));
      formData.append("schedule", String(scheduleAvailable));

      if (file) {
        formData.append("files", file);
      }
      setStep("submitting");
      // Simulate API call
      setTimeout(() => {
        setStep("success");
      }, 1500);

      const res: any = await api.uploadFile(
        "/audition-projects/submit-application/",
        formData,
      );

      if (!res.ok) {
        throw new Error("Failed to submit application");
      }

      setStep("success");
    } catch (error) {
      setStep("form");
    }
  };

  if (step === "success") {
    return (
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold text-gray-900">
            Application Sent!
          </DialogTitle>
          <DialogDescription className="text-center text-gray-500">
            Your application has been successfully submitted.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center text-center py-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4"
          >
            <CheckCircle className="w-8 h-8 text-green-600" />
          </motion.div>
          <p className="text-gray-500 mb-6">
            Your profile and materials have been sent to the casting director
            for{" "}
            <span className="font-semibold text-gray-900">
              {role.title || role.type}
            </span>
            .
          </p>
          <div className="bg-blue-50 text-blue-700 text-sm px-4 py-3 rounded-lg mb-6 w-full">
            You&apos;ll receive a notification when they view your application.
          </div>
          <Button
            onClick={onClose}
            className="w-full bg-[#4880FF] hover:bg-[#3D6FE6]"
          >
            Done
          </Button>
        </div>
      </DialogContent>
    );
  }

  if (step === "submitting") {
    return (
      <DialogContent className="max-w-md">
        <DialogHeader className="sr-only">
          <DialogTitle>Submitting Application</DialogTitle>
          <DialogDescription>
            Please wait while we send your application.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-[#4880FF] rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">
            Sending your application...
          </p>
        </div>
      </DialogContent>
    );
  }

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto overflow-x-visible">
      <DialogHeader>
        <DialogTitle className="text-xl">
          Applying for
          <span className="text-blue-400"> {role.title || role.name}</span>
        </DialogTitle>
        <DialogDescription className="text-[#6B7280]">
          {job.filmTitle || job.title} - {role.roleType || role.type}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-6 mt-1 max-w-md">
        {/* Profile Summary Card */}
        <div className="bg-gradient-to-r from-slate-50 to-white rounded-lg p-4 border border-slate-200 shadow-sm">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-full md:w-[120px] aspect-2/3 shrink-0 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-100 shadow-sm relative group transition-all">
              <Image
                src={profile?.image || "/placeholder-avatar.png"}
                alt={profile?.user?.full_name || "Profile"}
                fill
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-bold text-slate-900 truncate">
                  Your Cloud Profile
                </h4>
                <Badge className="bg-green-100 text-green-700 border-green-200 text-[10px] px-2 py-0 shrink-0">
                  VERIFIED
                </Badge>
              </div>

              <p className="text-xs text-slate-500 mb-2 truncate">
                This profile will be shared with the casting team.
              </p>

              <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                {profile?.user?.dob && (
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {profile.user.gender ? "Male" : "—"},{" "}
                    {Math.floor(
                      (Date.now() - new Date(profile.user.dob).getTime()) /
                        (1000 * 60 * 60 * 24 * 365.25),
                    )}
                  </span>
                )}

                {profile?.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {profile.city}
                  </span>
                )}

                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                  {profile?.profile_completion_percentage || 0}% Complete
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Existing Profile Media */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#4880FF]" />
              Smart Profile Included
            </h4>
            <Badge
              variant="outline"
              className="text-[10px] font-normal text-slate-500 bg-white"
            >
              Auto-Synced
            </Badge>
          </div>

          <div className="bg-slate-50/80 border border-slate-200 rounded-lg p-3.5">
            <div className="overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-start gap-3 p-2.5 bg-white border border-slate-100 rounded-md shadow-sm opacity-80 hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4 text-[#4880FF]" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">
                      Primary Headshot
                    </h5>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Default: Main_Headshot.jpg
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-2.5 bg-white border border-slate-100 rounded-md shadow-sm opacity-80 hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center shrink-0">
                    <Video className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">
                      Featured Showreel
                    </h5>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Default: Acting_Reel_2025
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-2.5 bg-white border border-slate-100 rounded-md shadow-sm opacity-80 hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">
                      Digital Resume
                    </h5>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Live Profile Data
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-2.5 bg-white border border-slate-100 rounded-md shadow-sm opacity-80 hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">
                      Verified Attributes
                    </h5>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Physical Stats & Skills
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 text-center">
                The casting director will receive your full interactive profile
                automatically.
              </p>
            </div>
          </div>

          {/* Additional Media Section */}
          <div className="border border-slate-200 rounded-lg my-4 p-4 bg-white">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-slate-900">
                Add Project Specific Assets
              </h4>
              <Badge
                variant="secondary"
                className="text-[10px] font-normal text-slate-500"
              >
                Optional
              </Badge>
            </div>

            <Tabs
              value={mediaType}
              onValueChange={(v: any) => setMediaType(v as any)}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 mb-4 border rounded-full">
                <TabsTrigger value="upload" className="text-xs rounded-full">
                  Upload File
                </TabsTrigger>
                <TabsTrigger value="link" className="text-xs rounded-full">
                  External Link
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="mt-0">
                <label
                  htmlFor="application-file"
                  className="border-2 border-dashed border-slate-200 rounded-lg p-6
      hover:border-[#4880FF] hover:bg-blue-50/10 transition-colors
      text-center cursor-pointer group block"
                >
                  <input
                    type="file"
                    id="application-file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setFile(e.target.files[0]);
                      }
                    }}
                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                  />

                  {/* Preview Area */}
                  {file && previewUrl ? (
                    <div className="space-y-3">
                      {file.type.startsWith("image/") && (
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="mx-auto max-h-40 rounded-md object-cover shadow-sm"
                        />
                      )}

                      {file.type.startsWith("video/") && (
                        <video
                          src={previewUrl}
                          controls
                          className="mx-auto max-h-40 rounded-md shadow-sm"
                        />
                      )}

                      {file.type.startsWith("audio/") && (
                        <audio src={previewUrl} controls className="w-full" />
                      )}

                      {!file.type.startsWith("image/") &&
                        !file.type.startsWith("video/") &&
                        !file.type.startsWith("audio/") && (
                          <div className="flex flex-col items-center gap-1 text-slate-700">
                            <FileText className="w-8 h-8 text-slate-400" />
                            <p className="text-sm font-medium">{file.name}</p>
                            <p className="text-xs text-slate-400">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        )}

                      <p className="text-xs text-[#4880FF] font-medium">
                        Click to replace file
                      </p>
                      {file && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setFile(null);
                            setPreviewUrl(null);
                          }}
                          className="mt-0 text-xs text-red-500 hover:underline"
                        >
                          Remove file
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-100 transition-colors">
                        <Upload className="w-5 h-5 text-slate-500 group-hover:text-[#4880FF]" />
                      </div>

                      <p className="text-sm font-medium text-slate-900 mb-1">
                        Click to upload or drag and drop
                      </p>

                      <p className="text-xs text-slate-500">
                        Video, Audio, or Images (Max 500MB)
                      </p>
                    </>
                  )}
                </label>
              </TabsContent>
            </Tabs>
          </div>

          {/* Availability & Logistics */}
          <div className="space-y-1 my-4">
            <h4 className="text-sm font-bold text-slate-90 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#4880FF]" />
              Availability & Logistics
            </h4>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white rounded border border-slate-200 shadow-sm shrink-0">
                  <MapPin className="w-4 h-4 text-slate-700" />
                </div>
                <div className="flex-1">
                  <h5 className="text-sm font-semibold text-slate-900">
                    Location Requirement
                  </h5>
                  <p className="text-xs text-slate-500 mt-1 mb-2">
                    This role requires physical presence in{" "}
                    <span className="font-medium text-slate-900">
                      {job.location}
                    </span>{" "}
                    for auditions/shoots.
                  </p>
                  <label className="flex items-start gap-2 cursor-pointer group">
                    <input
                      defaultChecked
                      type="checkbox"
                      className="mt-0.5 rounded border-slate-300 text-[#4880FF] focus:ring-[#4880FF]"
                      checked={locationRequirement}
                      onChange={(e) => setLocationRequirement(e.target.checked)}
                    />
                    <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                      I can report to this location.
                    </span>
                  </label>
                </div>
              </div>

              <div className="h-px bg-slate-200 w-full" />

              <div className="flex items-start gap-3">
                <div className="p-2 bg-white rounded border border-slate-200 shadow-sm shrink-0">
                  <Calendar className="w-4 h-4 text-slate-700" />
                </div>
                <div className="flex-1">
                  <h5 className="text-sm font-semibold text-slate-900">
                    Schedule
                  </h5>
                  <p className="text-xs text-slate-500 mt-1 mb-2">
                    Tentative Dates:{" "}
                    <span className="font-medium text-slate-900">
                      {role.shootingStartDate
                        ? new Date(role.shootingStartDate).toLocaleDateString()
                        : "To Be Announced"}
                    </span>
                  </p>
                  <label className="flex items-start gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      defaultChecked
                      checked={scheduleAvailable}
                      onChange={(e) => setScheduleAvailable(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#4880FF] focus:ring-[#4880FF]"
                    />
                    <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                      I am available during these dates.
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Cover Note */}
          <div className="space-y-1 my-4">
            <Label className="text-sm font-semibold text-slate-900">
              Cover Note
            </Label>
            <Textarea
              placeholder="Tell the casting director why you're perfect for this role..."
              className="min-h-25 text-sm resize-none"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {/* Requirements Check */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 mt-0.5" />
              <div className="text-xs text-amber-800">
                <p className="font-semibold mb-1">Role Requirements Match:</p>
                <ul className="list-disc list-inside space-y-0.5 ml-1 opacity-90">
                  <li>Gender: {role.gender} (Match)</li>
                  <li>
                    Age:{" "}
                    {role.ageRange || `${role.ageRangeMin}-${role.ageRangeMax}`}{" "}
                    (Match)
                  </li>
                  <li>Location: {job.location} (Match)</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-2">
            <Button
              onClick={handleSubmit}
              className="w-full bg-[#4880FF] hover:bg-[#3D6FE6] text-white h-11 text-base shadow-md shadow-blue-500/20"
            >
              Submit Application
            </Button>
            <p className="text-center text-xs text-slate-400 mt-3">
              By applying, you agree to share your profile and contact info with
              the production.
            </p>
          </div>
        </div>
      </div>
    </DialogContent>
  );
}
