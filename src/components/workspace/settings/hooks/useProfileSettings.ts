/**
 * components/workspace/settings/hooks/useProfileSettings.ts
 *
 * Central state + API orchestration for the Profile Settings page.
 * Keeps all async logic OUT of components so they stay pure UI.
 *
 * Returns:
 *  - data         : raw UserAccountData from backend
 *  - form         : flat, controlled form state (string fields, easier for inputs)
 *  - status       : "idle" | "loading" | "saving" | "error" | "success"
 *  - errorMessage : human-readable error if status === "error"
 *  - completionPct: profile_completion_percentage from backend
 *  - handlers     : typed change + save helpers
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { userAccountAPI } from "@/lib/api/userAccountAPI"; 
import type {
  UserAccountData,
  UserAccountUpdatePayload,
  PersonalInfoFields,
  CompanyInfoFields,
  LocationFields,
  ContactFields,
  SocialLinksFields,
} from "@/types/userAccount";

// ─── Status type ──────────────────────────────────────────────────────────────

export type ProfileSettingsStatus = "idle" | "loading" | "saving" | "error" | "success";

// ─── Flat form state ──────────────────────────────────────────────────────────
// All fields are strings for controlled inputs; we coerce on save.

export interface ProfileFormState
  extends PersonalInfoFields,
    CompanyInfoFields,
    LocationFields,
    ContactFields,
    SocialLinksFields {
  // User (read-only, shown in UI but not editable)
  full_name: string;
  email: string;
  mobile: string;
  // Profile image (separate upload flow)
  image: string; // URL from backend
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

function emptyForm(): ProfileFormState {
  return {
    // Personal
    screen_name: "",
    whatsapp_number: "",
    about_user: "",
    availability: "",
    willing_relocate: null,
    willing_travel: null,
    // Company
    registered_name: "",
    brand_name: "",
    established_year: "",
    about_company: "",
    // Location
    address: "",
    city: "",
    state: "",
    pincode: "",
    location: "",
    // Contact
    contact_person: "",
    contact_person_designation: "",
    contact_person_email: "",
    contact_person_phone: "",
    response_time: "",
    // Social
    website: "",
    linkedin_page: "",
    instagram: "",
    facebook_page: "",
    twitter: "",
    youtube_channel: "",
    behance_dribbble: "",
    agency_showreel: "",
    other_link: "",
    // User (read-only)
    full_name: "",
    email: "",
    mobile: "",
    // Image
    image: "",
  };
}

/** Map backend data → flat form state */
function dataToForm(data: UserAccountData): ProfileFormState {
  const str = (v: string | number | null | undefined): string =>
    v == null ? "" : String(v);

  return {
    // Personal
    screen_name: str(data.screen_name),
    whatsapp_number: str(data.whatsapp_number),
    about_user: str(data.about_user),
    availability: str(data.availability),
    willing_relocate: data.willing_relocate,
    willing_travel: data.willing_travel,
    // Company
    registered_name: str(data.registered_name),
    brand_name: str(data.brand_name),
    established_year: str(data.established_year),
    about_company: str(data.about_company),
    // Location
    address: str(data.address),
    city: str(data.city),
    state: str(data.state),
    pincode: str(data.pincode),
    location: str(data.location),
    // Contact
    contact_person: str(data.contact_person),
    contact_person_designation: str(data.contact_person_designation),
    contact_person_email: str(data.contact_person_email),
    contact_person_phone: str(data.contact_person_phone),
    response_time: str(data.response_time),
    // Social
    website: str(data.website),
    linkedin_page: str(data.linkedin_page),
    instagram: str(data.instagram),
    facebook_page: str(data.facebook_page),
    twitter: str(data.twitter),
    youtube_channel: str(data.youtube_channel),
    behance_dribbble: str(data.behance_dribbble),
    agency_showreel: str(data.agency_showreel),
    other_link: str(data.other_link),
    // User (read-only)
    full_name: str(data.user?.full_name),
    email: str(data.user?.email),
    mobile: str(data.user?.mobile),
    // Image
    image: str(data.image),
  };
}

/** Convert form state → PATCH payload (only non-empty / changed fields) */
function formToPayload(form: ProfileFormState): UserAccountUpdatePayload {
  const nullableStr = (v: string): string | null => (v.trim() === "" ? null : v.trim());

  return {
    screen_name: nullableStr(form.screen_name),
    whatsapp_number: nullableStr(form.whatsapp_number),
    about_user: nullableStr(form.about_user),
    availability: nullableStr(form.availability),
    willing_relocate: form.willing_relocate,
    willing_travel: form.willing_travel,
    registered_name: nullableStr(form.registered_name),
    brand_name: nullableStr(form.brand_name),
    established_year: nullableStr(form.established_year),
    about_company: nullableStr(form.about_company),
    address: nullableStr(form.address),
    city: nullableStr(form.city),
    state: nullableStr(form.state),
    pincode: nullableStr(form.pincode),
    location: nullableStr(form.location),
    contact_person: nullableStr(form.contact_person),
    contact_person_designation: nullableStr(form.contact_person_designation),
    contact_person_email: nullableStr(form.contact_person_email),
    contact_person_phone: nullableStr(form.contact_person_phone),
    response_time: nullableStr(form.response_time),
    website: nullableStr(form.website),
    linkedin_page: nullableStr(form.linkedin_page),
    instagram: nullableStr(form.instagram),
    facebook_page: nullableStr(form.facebook_page),
    twitter: nullableStr(form.twitter),
    youtube_channel: nullableStr(form.youtube_channel),
    behance_dribbble: nullableStr(form.behance_dribbble),
    agency_showreel: nullableStr(form.agency_showreel),
    other_link: nullableStr(form.other_link),
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseProfileSettingsReturn {
  data: UserAccountData | null;
  form: ProfileFormState;
  status: ProfileSettingsStatus;
  errorMessage: string;
  completionPct: number;
  pendingImageFile: File | null;
  previewImageUrl: string;

  // Handlers
  handleFieldChange: <K extends keyof ProfileFormState>(
    field: K,
    value: ProfileFormState[K]
  ) => void;
  handleImageSelect: (file: File) => void;
  handleSave: () => Promise<void>;
  handleSaveSection: (
    sectionPayload: UserAccountUpdatePayload
  ) => Promise<void>;
  reload: () => Promise<void>;
}

export function useProfileSettings(): UseProfileSettingsReturn {
  const [data, setData] = useState<UserAccountData | null>(null);
  const [form, setForm] = useState<ProfileFormState>(emptyForm());
  const [status, setStatus] = useState<ProfileSettingsStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState("");

  // Avoid stale closure in save functions
  const formRef = useRef(form);
  formRef.current = form;
  const pendingImageRef = useRef(pendingImageFile);
  pendingImageRef.current = pendingImageFile;

  // ── Load ────────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    try {
      setStatus("loading");
      setErrorMessage("");
      const accountData = await userAccountAPI.getProfile();
      setData(accountData);
      setForm(dataToForm(accountData));
      setStatus("idle");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load profile";
      setErrorMessage(msg);
      setStatus("error");
      toast.error(msg);
    }
  }, []);

  useEffect(() => {
    void load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Field change ────────────────────────────────────────────────────────────
  const handleFieldChange = useCallback(
    <K extends keyof ProfileFormState>(field: K, value: ProfileFormState[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // ── Image select (local preview only, uploaded on save) ─────────────────────
  const handleImageSelect = useCallback((file: File) => {
    setPendingImageFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewImageUrl(objectUrl);
  }, []);

  // ── Save all ────────────────────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    try {
      setStatus("saving");
      const currentForm = formRef.current;
      const imageFile = pendingImageRef.current;
      const payload = formToPayload(currentForm);

      let updatedData: UserAccountData;
      if (imageFile) {
        updatedData = await userAccountAPI.updateWithImage(payload, imageFile);
        setPendingImageFile(null);
        setPreviewImageUrl("");
      } else {
        updatedData = await userAccountAPI.update(payload);
      }

      setData(updatedData);
      setForm(dataToForm(updatedData));
      setStatus("success");
      toast.success("Profile saved successfully!");

      // Reset success state after 2s
      setTimeout(() => setStatus("idle"), 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save profile";
      setErrorMessage(msg);
      setStatus("error");
      toast.error(msg);
    }
  }, []);

  // ── Save a single section (for per-section save buttons) ────────────────────
  const handleSaveSection = useCallback(
    async (sectionPayload: UserAccountUpdatePayload) => {
      try {
        setStatus("saving");
        const updatedData = await userAccountAPI.update(sectionPayload);
        setData(updatedData);
        setForm(dataToForm(updatedData));
        setStatus("success");
        toast.success("Section saved!");
        setTimeout(() => setStatus("idle"), 2000);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to save";
        setErrorMessage(msg);
        setStatus("error");
        toast.error(msg);
      }
    },
    []
  );

  return {
    data,
    form,
    status,
    errorMessage,
    completionPct: data?.profile_completion_percentage ?? 0,
    pendingImageFile,
    previewImageUrl,
    handleFieldChange,
    handleImageSelect,
    handleSave,
    handleSaveSection,
    reload: load,
  };
}
