import type { ApplicationListingItem } from "@/components/auditions/api/applicationListingApi";

/** Normalized application shape for UI (handles API snake_case or camelCase) */
export interface PipelineApplication {
  id: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantPhoto?: string;
  ageMin: number;
  ageMax: number;
  gender: string;
  location: string;
  experience: string;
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
  [key: string]: unknown;
}

export function normalizeApplication(item: ApplicationListingItem): PipelineApplication {
  return {
    id: item.id,
    applicantName:
      item.applicantName ??
      (item as unknown as { applicant_name?: string }).applicant_name ??
      "",
    applicantEmail:
      item.applicantEmail ??
      item.applicant_email ??
      "",
    applicantPhone:
      item.applicantPhone ??
      item.applicant_phone ??
      "",
    applicantPhoto: item.applicantPhoto ?? item.applicant_photo,
    ageMin: item.ageMin ?? item.age ?? 0,
    ageMax: item.ageMax ?? item.age ?? 0,
    gender: item.gender ?? "",
    location: item.location ?? "",
    experience: item.experience ?? "",
    status: item.status ?? "pending",
    rating: item.rating,
    roleName: item.roleName ?? item.role_name ?? "",
    projectTitle: item.projectTitle ?? item.project_title ?? "",
    appliedDate: item.appliedDate ?? item.applied_date ?? "",
    lastUpdated: item.lastUpdated ?? item.last_updated ?? "",
    coverLetter: item.coverLetter ?? item.cover_letter ?? "",
    portfolioLink: item.portfolioLink ?? item.portfolio_link,
    videoLink: item.videoLink ?? item.video_link,
    resume: item.resume,
    auditionRoleId: item.auditionRoleId ?? item.audition_role_id,
    agreementStatus: item.agreement_status,
  };
}
