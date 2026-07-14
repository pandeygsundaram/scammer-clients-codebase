export interface PipelineApplication {
  id: string;
  userId?: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantPhoto?: string;
  ageMin: number | null;
  ageMax: number | null;
  gender: string;
  location: string;
  city: string;
  experience: string;
  totalExperience: number | null;
  status: string;
  rating?: number;
  roleName: string;
  projectTitle: string;
  appliedDate: string;
  lastUpdated: string;
  coverLetter: string;
  portfolioLink?: string;
  videoLink?: string;
  resume?: string;
  auditionRoleId?: string;
  agreementStatus?: string;
  raw: Record<string, unknown>;
  [key: string]: unknown;
  unread_message_count:number;
  chatroom_slug?: string;
}

function valueToName(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return "";
  if (typeof value === "object") return value.name || value.label || "";
  return "";
}

function getApplicantName(item: any): string {
  return (
    item?.applicantName ||
    item?.applicant_name ||
    item?.user_details?.screen_name ||
    item?.user_details?.user?.full_name ||
    item?.user_details?.user?.username ||
    "Unknown"
  );
}

function getInitialFile(item: any): string | undefined {
  const file = item?.application_file?.[0]?.file;
  return typeof file === "string" ? file : undefined;
}

export function normalizeApplication(item: any): PipelineApplication {
  const userDetails = item?.user_details ?? {};
  const user = userDetails?.user ?? {};
  const castExperience = userDetails?.cast_experiences ?? {};

  const totalExperience =
    typeof castExperience?.total_experience === "number"
      ? castExperience.total_experience
      : null;

  const city = userDetails?.city || item?.city || "";
  const location =
    item?.location ||
    userDetails?.location ||
    city ||
    valueToName(userDetails?.state) ||
    "—";

  const ageMin =
    item?.ageMin ??
    item?.age_min ??
    userDetails?.playing_age_min ??
    item?.age ??
    null;

  const ageMax =
    item?.ageMax ??
    item?.age_max ??
    userDetails?.playing_age_max ??
    item?.age ??
    null;

  const directUserId =
    typeof item?.user === "string" || typeof item?.user === "number"
      ? item.user
      : item?.user?.id;

  return {
    id: item?.id ?? "",
    userId: directUserId != null ? String(directUserId) : user?.id,
    applicantName: getApplicantName(item),
    applicantEmail: item?.applicantEmail ?? item?.applicant_email ?? user?.email ?? "",
    applicantPhone:
      item?.applicantPhone ??
      item?.applicant_phone ??
      userDetails?.whatsapp_number ??
      user?.mobile ??
      "",
    applicantPhoto:
      item?.applicantPhoto ??
      item?.applicant_photo ??
      userDetails?.image ??
      undefined,
    ageMin,
    ageMax,
    gender: valueToName(user?.gender) || item?.gender || "",
    location,
    city,
    experience:
      item?.experience ??
      (totalExperience !== null ? String(totalExperience) : ""),
    totalExperience,
    status: item?.application_status ?? item?.status ?? "pending",
    rating: item?.rating,
    roleName:
      item?.roleName ??
      item?.role_name ??
      item?.audition_role_details?.title ??
      item?.audition_role_name ??
      "Audition Role",
    projectTitle:
      item?.projectTitle ??
      item?.project_title ??
      item?.project?.title ??
      item?.audition_project?.title ??
      "",
    appliedDate:
      item?.appliedDate ??
      item?.applied_date ??
      item?.created_at ??
      "",
    lastUpdated:
      item?.lastUpdated ??
      item?.last_updated ??
      item?.updated_at ??
      item?.created_at ??
      "",
    coverLetter:
      item?.coverLetter ??
      item?.cover_letter ??
      item?.note ??
      "",
    portfolioLink: item?.portfolioLink ?? item?.portfolio_link,
    videoLink: item?.videoLink ?? item?.video_link,
    resume: item?.resume ?? getInitialFile(item),
    auditionRoleId:
      item?.auditionRoleId ??
      item?.audition_role_id ??
      item?.audition_role,
    agreementStatus: item?.agreement_status,
    raw: item,
    chatroom_slug: item?.chatroom_slug,
    unread_message_count: item?.unread_message_count,

  };
}

export function getApplicationInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";
}

export function formatApplicationDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}