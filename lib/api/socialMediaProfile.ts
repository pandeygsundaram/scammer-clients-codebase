// lib/api/socialMediaProfile.ts

import { API_ENDPOINTS, apiRequest, getAuthToken } from "./config";

const BASE = process.env.NEXT_PUBLIC_API_URL || "";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Language {
  id: string;
  name: string;
}

export interface City {
  id: string;
  name: string;
}

export interface SocialMediaType {
  id: string;
  name: string;
  code: string;
}

export interface UserPlatform {
  id: string;
  socialmedia: SocialMediaType;
  profile_link: string | null;
  extra_fields: Record<string, string | number>;
  total_views?: string | null;
}

export interface AgencyProfile {
  name: string | null;
  influencer_type: string;
  youtube_category: string | null;
  meta_role: string | null;
  tags: string | null;
  description: string | null;
  response_time: string | null;
  coverage_city: City[];
  language: Language[];
  coverage_state: { id: string; name: string }[];
  image: string | null;
  platforms: UserPlatform[];
  core_deliverable: Record<string, unknown>;
}

export interface UpdateProfilePayload {
  description?: string;
  response_time?: string;
  coverage_city?: string[];
  language?: string[];
  youtube_category?: string;
  meta_role?: string;
  image?: string;
}

export interface CreatePlatformPayload {
  socialmedia: string;
  profile_link?: string;
  extra_fields: Record<string, string | number>;
}

export interface UpdatePlatformPayload {
  profile_link?: string;
  extra_fields: Record<string, string | number>;
}

// ─── Profile API ─────────────────────────────────────────────────────────────

export async function getAgencyProfile(): Promise<AgencyProfile> {
  const res = await apiRequest<{ data: AgencyProfile }>(
    `${BASE}/api/social-media/account/profile/`,
    { method: "GET" }
  );
  return res.data;
}

export async function updateAgencyProfile(
  payload: UpdateProfilePayload
): Promise<AgencyProfile> {
  const res = await apiRequest<{ data: AgencyProfile }>(
    `${BASE}/api/social-media/account/profile/`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function uploadProfileImage(file: File): Promise<AgencyProfile> {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `${BASE}/api/social-media/account/profile/?image`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to upload image");
  }

  const json = await response.json();
  return json.data;
}

// ─── Language & City ─────────────────────────────────────────────────────────

export async function getLanguages(page = 1): Promise<{
  results: Language[];
  total_count: number;
  next: number | null;
}> {
  const res = await apiRequest<{
    data: {
      results: Language[];
      total_count: number;
      page: { next: number | null };
    };
  }>(`${BASE}/api/hoarding/language-list/?page=${page}`, { method: "GET" });

  return {
    results: res.data.results,
    total_count: res.data.total_count,
    next: res.data.page.next,
  };
}

export async function getAllLanguages(): Promise<Language[]> {
  const all: Language[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const { results, next } = await getLanguages(page);
    all.push(...results);
    hasMore = next !== null;
    page++;
  }

  return all;
}

export async function getCities(): Promise<City[]> {
  const res = await apiRequest<{ data: { results: City[] } }>(
    `${BASE}/api/hoarding/city-list/`,
    { method: "GET" }
  );
  return res.data.results;
}

// ─── Available Social Media Platforms ────────────────────────────────────────

export async function getAvailableSocialMedia(): Promise<SocialMediaType[]> {
  const res = await apiRequest<{
    data: { results: SocialMediaType[] };
  }>(`${BASE}/api/social-media/platform-list/`, { method: "GET" });
  return res.data.results;
}

// ─── User Platform CRUD ───────────────────────────────────────────────────────

export async function getUserPlatforms(): Promise<UserPlatform[]> {
  const res = await apiRequest<{ data: { results: UserPlatform[] } }>(
    `${BASE}/api/social-media/social-media-platform/`,
    { method: "GET" }
  );
  return res.data.results;
}

export async function createUserPlatform(
  payload: CreatePlatformPayload
): Promise<UserPlatform> {
  const res = await apiRequest<{ data: UserPlatform }>(
    `${BASE}/api/social-media/social-media-platform/`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function updateUserPlatform(
  id: string,
  payload: UpdatePlatformPayload
): Promise<UserPlatform> {
  const res = await apiRequest<{ data: UserPlatform }>(
    `${BASE}/api/social-media/social-media-platform/${id}/`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function deleteUserPlatform(id: string): Promise<void> {
  await apiRequest<void>(
    `${BASE}/api/social-media/social-media-platform/${id}/`,
    { method: "DELETE" }
  );
}