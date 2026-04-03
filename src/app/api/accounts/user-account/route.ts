/**
 * app/api/accounts/user-account/route.ts
 *
 * Next.js App Router proxy for /api/accounts/user-account/ on Django.
 *
 * Supported methods:
 *  GET   → fetch the current user's account profile
 *  PATCH → update profile fields (multipart/form-data)
 */

import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import axios from "axios";

const DJANGO_BASE_URL =
  process.env.NEXT_PUBLIC_DJANGO_BASE_URL ??
  "https://django-backend-to6oqnny4a-el.a.run.app";

const DJANGO_ENDPOINT = `${DJANGO_BASE_URL}/api/accounts/user-account/`;

// ─── Auth ─────────────────────────────────────────────────────────────────────

async function getBearerHeader(
  req: NextRequest
): Promise<{ Authorization: string } | null> {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  // The property in our JWT is accessToken, not access_token
  const accessToken = (token?.accessToken || token?.access_token) as string;
  if (!accessToken) return null;
  return { Authorization: `Bearer ${accessToken}` };
}

// ─── GET ──────────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const authHeader = await getBearerHeader(req);
  if (!authHeader) {
    return NextResponse.json(
      { status: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const response = await axios.get(DJANGO_ENDPOINT, {
      headers: { ...authHeader },
    });

    return NextResponse.json(response.data, { status: response.status });
  } catch (error: any) {
    if (error.response) {
      return NextResponse.json(error.response.data, { status: error.response.status });
    }
    console.error("[user-account GET] upstream error:", error);
    return NextResponse.json(
      { status: false, message: "Failed to reach backend" },
      { status: 502 }
    );
  }
}

// ─── PATCH ────────────────────────────────────────────────────────────────────

export async function PATCH(req: NextRequest) {
  const authHeader = await getBearerHeader(req);
  if (!authHeader) {
    return NextResponse.json(
      { status: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const contentType = req.headers.get("content-type") ?? "";

  try {
    const forwardHeaders: Record<string, string> = { ...authHeader };
    let dataToForward: any;

    if (contentType.includes("multipart/form-data")) {
      const incoming = await req.formData();
      const clean = new FormData();

      for (const [key, value] of incoming.entries()) {
        if (key === "images" || key.startsWith("images[")) {
          console.warn(`[user-account PATCH] Stripped disallowed field: ${key}`);
          continue;
        }
        clean.append(key, value);
      }
      dataToForward = clean;
      // Axios handles Content-Type for FormData automatically
    } else {
      dataToForward = await req.json();
      forwardHeaders["Content-Type"] = "application/json";
    }

    const response = await axios.patch(DJANGO_ENDPOINT, dataToForward, {
      headers: forwardHeaders,
    });

    return NextResponse.json(response.data, { status: response.status });
  } catch (error: any) {
    if (error.response) {
      console.error("[user-account PATCH] Django returned error:", error.response.status, error.response.data);
      return NextResponse.json(error.response.data, { status: error.response.status });
    }
    console.error("[user-account PATCH] upstream error:", error);
    return NextResponse.json(
      { status: false, message: "Failed to reach backend" },
      { status: 502 }
    );
  }
}
