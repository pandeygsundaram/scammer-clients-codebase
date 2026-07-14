// socialLinks.ts
import {
  ExternalLink,
  Instagram,
  Globe,
  MessageCircle,
  Linkedin,
  Facebook,
  Youtube,
  Twitter,
} from "lucide-react";

export const SOCIAL_LINKS = [
  {
    key: "website",
    label: "Website",
    subLabel: "Visit Website",
    getUrl: (u: any) => u?.website || null,
    icon: Globe,
    hoverBg: "hover:bg-slate-50",
    hoverBorder: "hover:border-slate-300",
    accentBg: "bg-slate-100",
    accentHoverBg: "group-hover:bg-slate-200",
    accentColor: "text-slate-600",
  },
  {
    key: "instagram",
    label: "Instagram",
    subLabel: (u: any) =>
      u?.instagram ? `@${u.instagram.replace("@", "")}` : null,
    getUrl: (u: any) =>
      u?.instagram
        ? u.instagram.startsWith("http")
          ? u.instagram
          : `https://instagram.com/${u.instagram.replace("@", "")}`
        : null,
    icon: Instagram,
    hoverBg: "hover:bg-pink-50",
    hoverBorder: "hover:border-pink-200",
    accentBg: "bg-pink-50",
    accentHoverBg: "group-hover:bg-pink-100",
    accentColor: "text-pink-600",
  },
  {
    key: "whatsapp_number",
    label: "WhatsApp",
    subLabel: (u: any) => u?.whatsapp_number || null,
    getUrl: (u: any) =>
      u?.whatsapp_number
        ? `https://wa.me/${u.whatsapp_number.replace(/\D/g, "")}`
        : null,
    icon: MessageCircle,
    hoverBg: "hover:bg-emerald-50",
    hoverBorder: "hover:border-emerald-200",
    accentBg: "bg-emerald-50",
    accentHoverBg: "group-hover:bg-emerald-100",
    accentColor: "text-emerald-600",
  },
  {
    key: "linkedin_page",
    label: "LinkedIn",
    subLabel: "View Profile",
    getUrl: (u: any) => u?.linkedin_page || null,
    icon: Linkedin,
    hoverBg: "hover:bg-blue-50",
    hoverBorder: "hover:border-blue-200",
    accentBg: "bg-blue-50",
    accentHoverBg: "group-hover:bg-blue-100",
    accentColor: "text-blue-600",
  },
  {
    key: "facebook_page",
    label: "Facebook",
    subLabel: "View Page",
    getUrl: (u: any) => u?.facebook_page || null,
    icon: Facebook,
    hoverBg: "hover:bg-indigo-50",
    hoverBorder: "hover:border-indigo-200",
    accentBg: "bg-indigo-50",
    accentHoverBg: "group-hover:bg-indigo-100",
    accentColor: "text-indigo-600",
  },
  {
    key: "youtube_channel",
    label: "YouTube",
    subLabel: "Watch Videos",
    getUrl: (u: any) => u?.youtube_channel || null,
    icon: Youtube,
    hoverBg: "hover:bg-red-50",
    hoverBorder: "hover:border-red-200",
    accentBg: "bg-red-50",
    accentHoverBg: "group-hover:bg-red-100",
    accentColor: "text-red-600",
  },
  {
    key: "twitter",
    label: "Twitter / X",
    subLabel: (u: any) =>
      u?.twitter ? `@${u.twitter.replace("@", "")}` : null,
    getUrl: (u: any) =>
      u?.twitter
        ? u.twitter.startsWith("http")
          ? u.twitter
          : `https://twitter.com/${u.twitter.replace("@", "")}`
        : null,
    icon: Twitter,
    hoverBg: "hover:bg-sky-50",
    hoverBorder: "hover:border-sky-200",
    accentBg: "bg-sky-50",
    accentHoverBg: "group-hover:bg-sky-100",
    accentColor: "text-sky-600",
  },
  {
    key: "behance_dribbble",
    label: "Portfolio (Behance/Dribbble)",
    subLabel: "View Portfolio",
    getUrl: (u: any) => u?.behance_dribbble || null,
    icon: ExternalLink,
    hoverBg: "hover:bg-violet-50",
    hoverBorder: "hover:border-violet-200",
    accentBg: "bg-violet-50",
    accentHoverBg: "group-hover:bg-violet-100",
    accentColor: "text-violet-600",
  },
  {
    key: "agency_showreel",
    label: "Showreel",
    subLabel: "Watch Reel",
    getUrl: (u: any) => u?.agency_showreel || null,
    icon: ExternalLink,
    hoverBg: "hover:bg-amber-50",
    hoverBorder: "hover:border-amber-200",
    accentBg: "bg-amber-50",
    accentHoverBg: "group-hover:bg-amber-100",
    accentColor: "text-amber-600",
  },
  {
    key: "wiki_link",
    label: "Wikipedia",
    subLabel: "View Article",
    getUrl: (u: any) => u?.wiki_link || null,
    icon: Globe,
    hoverBg: "hover:bg-stone-50",
    hoverBorder: "hover:border-stone-200",
    accentBg: "bg-stone-100",
    accentHoverBg: "group-hover:bg-stone-200",
    accentColor: "text-stone-700",
  },
  {
    key: "other_link",
    label: "Other Link",
    subLabel: "Open Link",
    getUrl: (u: any) => u?.other_link || null,
    icon: ExternalLink,
    hoverBg: "hover:bg-zinc-50",
    hoverBorder: "hover:border-zinc-200",
    accentBg: "bg-zinc-100",
    accentHoverBg: "group-hover:bg-zinc-200",
    accentColor: "text-zinc-700",
  },
];

export const SKILL_SECTIONS = [
  { key: "Dance Style", label: "Dance Styles" },
  { key: "Musical Instrument", label: "Musical Instruments" },
  { key: "Technical Skills", label: "Technical Skills" },
  { key: "Other Skills", label: "Other Skills" },
];

// physicalFields.ts
export const PHYSICAL_FIELDS = [
  {
    key: "height",
    label: "Height",
    // Raw value is stored in centimeters — convert to feet & inches for
    // display, e.g. 180 cm → 5'11".
    get: (u: any) => {
      const cm = parseFloat(u?.physical_attribute?.height);
      if (!cm || Number.isNaN(cm) || cm <= 0) return null;
      const totalInches = cm / 2.54;
      let feet = Math.floor(totalInches / 12);
      let inches = Math.round(totalInches - feet * 12);
      if (inches === 12) {
        feet += 1;
        inches = 0;
      }
      return `${feet}'${inches}"`;
    },
  },
  {
    key: "weight",
    label: "Weight",
    get: (u: any) => {
      const w = u?.physical_attribute?.weight;
      return w ? `${w} kg` : null;
    },
  },
  {
    key: "body_type",
    label: "Body Type",
    get: (u: any) => u?.physical_attribute?.body_type?.name || null,
  },
  {
    key: "complexion",
    label: "Complexion",
    get: (u: any) => u?.physical_attribute?.complexion?.name || null,
  },
  {
    key: "eye_color",
    label: "Eye Colour",
    get: (u: any) => u?.physical_attribute?.eye_color?.name || null,
  },
  {
    key: "hair_color",
    label: "Hair Colour",
    get: (u: any) => u?.physical_attribute?.hair_color?.name || null,
  },
  {
    key: "hair_length",
    label: "Hair Length",
    get: (u: any) => u?.physical_attribute?.hair_length?.name || null,
  },
  {
    key: "hair_type",
    label: "Hair Type",
    get: (u: any) => u?.physical_attribute?.hair_type?.name || null,
  },
];

// aboutFields.ts
export const ABOUT_FIELDS = [
  {
    key: "screen_name",
    label: "Screen Name",
    get: (u: any) => u?.screen_name || null,
  },
  {
    key: "department",
    label: "Department",
    get: (u: any) => u?.user?.department?.name || null,
  },
  {
    key: "sub_department",
    label: "Sub Department",
    get: (u: any) => u?.user?.sub_department?.name || null,
  },
  {
    key: "playing_age",
    label: "Playing Age",
    get: (u: any) =>
      u?.playing_age_min && u?.playing_age_max
        ? `${u.playing_age_min} – ${u.playing_age_max} yrs`
        : null,
  },
  {
    key: "experience",
    label: "Total Experience",
    get: (u: any) =>
      u?.cast_experiences?.total_experience
        ? `${u.cast_experiences.total_experience} yrs`
        : null,
  },
  {
    key: "experience_level",
    label: "Experience Level",
    get: (u: any) =>
      u?.cast_experiences?.experience_level
        ? u.cast_experiences.experience_level.replace("_", "–")
        : null,
  },
  {
    key: "location",
    label: "Location",
    get: (u: any) => [u?.city, u?.pincode].filter(Boolean).join(", ") || null,
  },
  {
    key: "union_status",
    label: "Union Status",
    get: (u: any) => u?.union?.status || null,
  },
  {
    key: "languages",
    label: "Languages",
    isBadges: true,
    get: (u: any) => u?.skills?.language_skill?.map((l: any) => l.name) || [],
  },
  {
    key: "willing_relocate",
    label: "Willing to Relocate",
    get: (u: any) =>
      u?.willing_relocate === null ? null : u?.willing_relocate ? "Yes" : "No",
  },
  {
    key: "willing_travel",
    label: "Willing to Travel",
    get: (u: any) =>
      u?.willing_travel === null ? null : u?.willing_travel ? "Yes" : "No",
  },
];

export const EXPERIENCE_FIELDS = [
  {
    key: "years",
    label: "Years of Experience",
    get: (d: any) => d?.experience ?? null,
  },
  {
    key: "level",
    label: "Experience Level",
    isBadge: true,
    get: (d: any) => d?.experience_level || "Professional",
    badgeClass: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-0",
  },
];

export const LANGUAGE_LEVEL_MAP: Record<string, string> = {
  native: "NATIVE",
  fluent: "FLUENT",
  conversational: "CONVERSATIONAL",
};

export const getLanguages = (d: any) => {
  // Example expected shape:
  // skills: { languages: [{ name: "Hindi", level: "native" }] }
  return d?.skills?.languages || [];
};
