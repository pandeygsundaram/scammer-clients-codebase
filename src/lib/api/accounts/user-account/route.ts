/**
 * app/api/accounts/user-account/route.ts
 *
 * Next.js App Router proxy for /api/accounts/user-account/ on Django.
 *
 * Supported methods:
 *  GET   → fetch the current user's account profile
 *  PATCH → update profile fields (multipart/form-data — never application/json)
 *
 * The PATCH handler strips `images` fields from forwarded FormData to prevent
 * the Django error: "Maximum 10 gallery images allowed."
 * Gallery image uploads should use a dedicated endpoint, not this proxy.
 */

import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const DJANGO_BASE_URL =
  process.env.NEXT_PUBLIC_DJANGO_BASE_URL ??
  "https://django-backend-to6oqnny4a-el.a.run.app";

const DJANGO_ENDPOINT = `${DJANGO_BASE_URL}/api/accounts/user-account/`;

// ─── Auth ─────────────────────────────────────────────────────────────────────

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
      headers: { "Content-Type": "application/json", ...authHeader },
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
    const forwardHeaders: Record<string, string> = { ...authHeader };

    if (contentType.includes("multipart/form-data")) {
      // Always FormData for PATCH — Django requires multipart for nested fields.
      // Strip any `images` entries to prevent the gallery limit error:
      //   "Maximum 10 gallery images allowed."
      // Gallery image uploads should use a dedicated endpoint.
      const incoming = await req.formData();
      const clean = new FormData();

      for (const [key, value] of incoming.entries()) {
        // Drop gallery image fields — they are not part of a profile update
        if (key === "images" || key.startsWith("images[")) {
          console.warn(
            `[user-account PATCH] Stripped disallowed field: ${key}`
          );
          continue;
        }
        clean.append(key, value);
      }

      body = clean;
      // Do NOT set Content-Type — fetch sets it with the multipart boundary
    } else {
      // Fallback: treat as raw text (should not normally reach here since
      // buildProfileFormData always produces FormData, but kept for safety)
      console.warn(
        "[user-account PATCH] Non-multipart request received — forwarding as-is"
      );
      body = await req.text();
      forwardHeaders["Content-Type"] = "application/json";
    }

    const upstream = await fetch(DJANGO_ENDPOINT, {
      method: "PATCH",
      headers: forwardHeaders,
      body,
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      console.error(
        "[user-account PATCH] Django returned error:",
        upstream.status,
        data
      );
    }

    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error("[user-account PATCH] upstream error:", error);
    return NextResponse.json(
      { status: false, message: "Failed to reach backend" },
      { status: 502 }
    );
  }
}