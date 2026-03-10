/**
 * lib/api/userAccount.ts
 *
 * Calls Django directly — same pattern as userProfileAPI in this project.
 * Uses NEXT_PUBLIC_DJANGO_BASE_URL (not NEXT_PUBLIC_API_BASE_URL) to match
 * the env var the rest of the codebase relies on.
 */

import type {
  UserAccountData,
  UserAccountResponse,
  UserAccountUpdatePayload,
} from "@/types/userAccount";

// ─── Helpers ─────────────────────────────────────────────────────────────────

// ✅ Match the env var used everywhere else in this project
const BASE_URL =
  process.env.NEXT_PUBLIC_DJANGO_BASE_URL ??
  "https://django-backend-to6oqnny4a-el.a.run.app";

// ✅ Trailing slash required — Django returns 301 without it, which drops the body on PATCH
const ENDPOINT = `${BASE_URL}/api/accounts/user-account/`;

function getAuthToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("cineartery_auth_token") ?? "";
}

function authHeaders(): HeadersInit {
  const token = getAuthToken();
  return {
    Authorization: `Bearer ${token}`,
  };
}

async function parseResponse<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!res.ok || !json.status) {
    const message = json.message ?? `HTTP ${res.status}`;
    throw new Error(message);
  }
  return json as T;
}

// ─── GET /api/accounts/user-account/ ─────────────────────────────────────────

export async function fetchUserAccount(): Promise<UserAccountData> {
  const res = await fetch(ENDPOINT, {
    method: "GET",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  const parsed = await parseResponse<UserAccountResponse>(res);
  return parsed.data;
}

// ─── PATCH /api/accounts/user-account/ (JSON fields only) ────────────────────

export async function updateUserAccount(
  payload: UserAccountUpdatePayload
): Promise<UserAccountData> {
  const res = await fetch(ENDPOINT, {
    method: "PATCH",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const parsed = await parseResponse<UserAccountResponse>(res);
  return parsed.data;
}

// ─── PATCH /api/accounts/user-account/ (with image upload via FormData) ───────

export async function updateUserAccountWithImage(
  payload: UserAccountUpdatePayload,
  imageFile: File
): Promise<UserAccountData> {
  const formData = new FormData();

  (Object.keys(payload) as (keyof UserAccountUpdatePayload)[]).forEach((key) => {
    const value = payload[key];
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  formData.append("image", imageFile);

  const res = await fetch(ENDPOINT, {
    method: "PATCH",
    headers: {
      // ⚠️ Do NOT set Content-Type — browser sets multipart boundary automatically
      ...authHeaders(),
    },
    body: formData,
  });

  const parsed = await parseResponse<UserAccountResponse>(res);
  return parsed.data;
}

// ─── Convenience: update only the profile image ───────────────────────────────

export async function updateProfileImage(imageFile: File): Promise<UserAccountData> {
  return updateUserAccountWithImage({}, imageFile);
}

// ─── Bundled export object (mirrors existing API file conventions) ────────────

export const userAccountAPI = {
  getProfile: fetchUserAccount,
  update: updateUserAccount,
  updateWithImage: updateUserAccountWithImage,
  updateImage: updateProfileImage,
} as const;