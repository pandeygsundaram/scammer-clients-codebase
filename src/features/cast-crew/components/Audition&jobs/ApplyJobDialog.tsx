"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import {
  BriefcaseBusiness,
  CheckCircle,
  Clapperboard,
  Link as LinkIcon,
  MapPin,
} from "lucide-react";

import { api } from "@/lib/api/client";

import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { producerPlansAPI } from "@/lib/api/produderPlan";
import { useRouter } from "next/navigation";
interface ApplyJobDialogProps {
  role: any;
  job?: any;
  onClose?: () => void;
}

interface UserProfile {
  screen_name?: string | null;
  image?: string | null;
  city?: string | null;
  user?: {
    full_name?: string | null;
  } | null;
}

export function ApplyJobDialog({
  role,
  onClose,
}: ApplyJobDialogProps) {
  const [step, setStep] = useState<"form" | "submitting" | "success">(
    "form",
  );
  const [externalLink, setExternalLink] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
const router = useRouter();
  useEffect(() => {
    let isMounted = true;

    const fetchUserProfile = async () => {
      try {
        setIsProfileLoading(true);
        setProfileError("");

        const response: any = await producerPlansAPI.getUserProfile();
        const profileResponse = response?.data ?? response;
        const fetchedProfile = profileResponse?.user ?? null;

        if (!fetchedProfile) {
          throw new Error("Profile data is unavailable");
        }

        if (isMounted) {
          setUserProfile(fetchedProfile);
        }
      } catch (fetchError) {
        if (isMounted) {
          setProfileError(
            fetchError instanceof Error
              ? fetchError.message
              : "Unable to load your profile",
          );
        }
      } finally {
        if (isMounted) {
          setIsProfileLoading(false);
        }
      }
    };

    void fetchUserProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const profileName =
    userProfile?.user?.full_name || userProfile?.screen_name || "";
  const profileImage = userProfile?.image || "/placeholder-avatar.png";
  const profileCity = userProfile?.city || "";

  const roleTitle = role?.title || "";
  const roleCategory = role?.role_category?.name || "";
  const projectName = role?.project_setup?.project_name || "";
  const producerName = role?.project_setup?.producer_name || "";

  const handleSubmit = async () => {
    try {
      setError("");
      setStep("submitting");

      const formData = new FormData();
      formData.append("audition_role", role.id);
      formData.append("external_link", externalLink.trim());
      formData.append("note", note.trim());

      const response: any = await api.uploadFile(
        "/audition-projects/submit-application/",
        formData,
      );

      if (response?.ok === false || response?.status === false) {
        throw new Error(
          response?.message || "Failed to submit application",
        );
      }

      setStep("success");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to submit application. Please try again.",
      );
      setStep("form");
    }
  };

  if (step === "success") {
    return (
      <DialogContent className="max-w-sm rounded-xl p-6">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold text-zinc-900">
            Application Sent!
          </DialogTitle>
          <DialogDescription className="text-center text-zinc-500">
            Your application has been successfully submitted.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center py-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100"
          >
            <CheckCircle className="h-8 w-8 text-emerald-600" />
          </motion.div>
          <p className="mb-6 text-sm text-zinc-500">
            Your profile and application have been shared with the production.
          </p>
          <Button onClick={onClose} className="w-full bg-[#4C82F7]">
            Done
          </Button>
        </div>
      </DialogContent>
    );
  }

  if (step === "submitting") {
    return (
      <DialogContent className="max-w-sm rounded-xl p-6">
        <DialogHeader className="sr-only">
          <DialogTitle>Submitting Application</DialogTitle>
          <DialogDescription>
            Please wait while your application is submitted.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center py-12">
          <div className="mb-4 h-11 w-11 animate-spin rounded-full border-4 border-blue-100 border-t-[#4C82F7]" />
          <p className="text-sm font-medium text-zinc-600">
            Sending your application...
          </p>
        </div>
      </DialogContent>
    );
  }

  return (
    <DialogContent className="max-h-[92vh] max-w-[430px] overflow-y-auto rounded-[12px] border-zinc-200 p-0 shadow-2xl sm:rounded-xl">
      <DialogHeader className="border-b border-zinc-200 px-5 py-4 pr-12 text-left">
        <div className="flex items-center gap-3">
          
            <Clapperboard className="h-9 w-9 text-[#4C82F7]" />
       
          <div>
            <DialogTitle className="text-[24px] font-bold leading-tight text-zinc-950">
              Submit Your Application
            </DialogTitle>
            <DialogDescription className="mt-0.5 text-[12px] font-[500] text-[#0A0A0A]">
              Your profile will be shared with the Production for evaluation.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="space-y-4 px-4 pb-5 ">
<section className="relative rounded-xl border border-zinc-200 bg-[#F8FAFCCC] p-3 shadow-sm">
  <button
    type="button"
    onClick={() => {
      if (!role.agency_details) return;

      router.push(`/portfolio/${role.agency_details}`);
    }}
    disabled={!role.agency_details}
    aria-label={`View portfolio for ${roleTitle}`}
    className="absolute right-3 top-3 z-10 inline-flex h-7 items-center justify-center rounded-md border border-[#4880FF] bg-white px-2 text-[11px] font-semibold text-[#2563EB] transition-colors hover:bg-[#EFF6FF] disabled:cursor-not-allowed disabled:opacity-50"
  >
    View Profile
  </button>

  <div className="pr-24">
    <div className="flex items-center gap-2">
      <h3 className="text-sm font-bold text-zinc-900">{roleTitle}</h3>

      {roleCategory && (
        <span className="rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-zinc-500">
          {roleCategory}
        </span>
      )}
    </div>

    <div className="mt-2 space-y-1 text-[11px] text-zinc-500">
      {projectName && (
        <div className="flex items-center gap-2 font-semibold text-zinc-800">
          <Clapperboard className="h-3 w-3 text-zinc-400" />
          <span>{projectName}</span>
        </div>
      )}

      {producerName && (
        <div className="flex items-center gap-2">
          <BriefcaseBusiness className="h-3 w-3 text-zinc-400" />
          <span>{producerName}</span>
        </div>
      )}
    </div>
  </div>
</section>

        <section className="flex min-h-[74px] items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 shadow-sm">
          {isProfileLoading ? (
            <>
              <div className="h-12 w-12 shrink-0 animate-pulse rounded-full bg-zinc-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-32 animate-pulse rounded bg-zinc-200" />
                <div className="h-2.5 w-56 max-w-full animate-pulse rounded bg-zinc-100" />
                <div className="h-2.5 w-20 animate-pulse rounded bg-zinc-100" />
              </div>
            </>
          ) : profileError ? (
            <div className="w-full py-1 text-center">
              <p className="text-xs font-semibold text-zinc-700">
                Unable to load your profile
              </p>
              <p className="mt-1 text-[9px] text-red-500">{profileError}</p>
            </div>
          ) : (
            <>
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100">
                <Image
                  src={profileImage}
                  alt={profileName || "Your profile"}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-xs font-bold text-zinc-900">
                    {profileName || "Your Cloud Profile"}
                  </h3>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[8px] font-medium text-emerald-600 ring-1 ring-inset ring-emerald-200">
                    Auto-Synced
                  </span>
                </div>
                <p className="mt-1 text-[9px] text-zinc-400">
                  Updated Profile will be shared with the Production team.
                </p>
                {profileCity && (
                  <div className="mt-1.5 flex items-center gap-1 text-[9px] text-zinc-500">
                    <MapPin className="h-3 w-3 text-blue-400" />
                    <span>{profileCity}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-3 shadow-sm">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h3 className="text-[11px] font-bold text-zinc-900">
              Add Project Specific Assets
            </h3>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[8px] text-zinc-400">
              Optional
            </span>
          </div>

          <Label
            htmlFor="application-external-link"
            className="mb-1.5 block text-[10px] font-medium text-zinc-700"
          >
            External Link
          </Label>
          <div className="relative">
            <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blue-400" />
            <Input
              id="application-external-link"
              type="url"
              value={externalLink}
              onChange={(event) => setExternalLink(event.target.value)}
              placeholder="Paste YouTube, Vimeo, or Drive link..."
              className="h-9 border-0 bg-zinc-50 pl-9 text-[10px] shadow-none placeholder:text-zinc-400 focus-visible:ring-1"
            />
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-[9px] leading-relaxed text-zinc-400">
            <CheckCircle className="mt-0.5 h-3 w-3 shrink-0 text-blue-400" />
            <span>
              Share a link to your audition video or showreel. Ensure the link
              is publicly accessible or has correct permissions.
            </span>
          </p>
        </section>

        <div className="space-y-1.5">
          <Label
            htmlFor="application-cover-note"
            className="text-[10px] font-bold text-zinc-800"
          >
            Cover Note
          </Label>
          <Textarea
            id="application-cover-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Tell the casting director why you're perfect for this role..."
            className="min-h-[76px] resize-none border-0 bg-zinc-50 text-[10px] shadow-none placeholder:text-zinc-400 focus-visible:ring-1"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {error}
          </p>
        )}

        <div className="pt-1">
          <Button
            onClick={handleSubmit}
            className="h-10 w-full bg-[#4C82F7] text-xs font-medium text-white shadow-lg shadow-blue-500/20 hover:bg-[#3D72E3]"
          >
            Submit Application
          </Button>
          <p className="mt-2.5 text-center text-[8px] text-zinc-400">
            By applying, you agree to share your profile and contact info with
            the production.
          </p>
        </div>
      </div>
    </DialogContent>
  );
}