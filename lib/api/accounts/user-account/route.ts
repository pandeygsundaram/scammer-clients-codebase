/**
 * app/api/accounts/user-account/route.ts
 *
 * Next.js App Router proxy for /api/accounts/user-account/ on Django.
 *
 * Supported methods:
 *  GET   → fetch the current user's account profile
 *  PATCH → update profile fields (JSON or multipart/form-data for image upload)
 *
 * Auth:
 *  Reads the NextAuth session token via getToken() — same approach used by
 *  /api/auth/get-token in this project.  The Bearer token is forwarded to Django.
 *
 * Why a proxy instead of calling Django directly from the client?
 *  - Keeps the Django base URL and auth token server-side (not exposed in browser).
 *  - Matches the pattern of all other workspace API routes.
 */

import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const DJANGO_BASE_URL =
  process.env.NEXT_PUBLIC_DJANGO_BASE_URL ??
  "https://django-backend-to6oqnny4a-el.a.run.app";

const DJANGO_ENDPOINT = `${DJANGO_BASE_URL}/api/accounts/user-account/`;

// ─── Shared: build the Authorization header from NextAuth session ─────────────

async function getBearerHeader(
  req: NextRequest
): Promise<{ Authorization: string } | null> {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.access_token) return null;
  return { Authorization: `Bearer ${token.access_token as string}` };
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
    const upstream = await fetch(DJANGO_ENDPOINT, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...authHeader,
      },
      cache: "no-store",
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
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
    let body: BodyInit;
    let forwardHeaders: Record<string, string>;

    if (contentType.includes("multipart/form-data")) {
      // Image upload — forward the raw FormData stream to Django.
      // Do NOT set Content-Type manually; fetch will add the boundary automatically.
      const formData = await req.formData();
      body = formData;
      forwardHeaders = { ...authHeader };
    } else {
      // Plain JSON update
      const json = await req.text(); // text() avoids double-parsing
      body = json;
      forwardHeaders = {
        "Content-Type": "application/json",
        ...authHeader,
      };
    }

    const upstream = await fetch(DJANGO_ENDPOINT, {
      method: "PATCH",
      headers: forwardHeaders,
      body,
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error("[user-account PATCH] upstream error:", error);
    return NextResponse.json(
      { status: false, message: "Failed to reach backend" },
      { status: 502 }
    );
  }
}