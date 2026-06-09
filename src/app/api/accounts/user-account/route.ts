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
  process.env.DJANGO_BASE_URL ??
  "";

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
  console.log('[user-account PATCH] Content-Type:', contentType);

  try {
    const forwardHeaders: Record<string, string> = { ...authHeader };
    let dataToForward: any;

    if (contentType.includes("multipart/form-data")) {
      const incoming = await req.formData();
      
      // Debug logging for image upload investigation
      console.log('[user-account PATCH] FormData entries:', Array.from(incoming.entries()).map(([k, _v]) => k));

      // Create a new FormData for node-fetch/axios compatibility
      const FormDataNode = (await import('form-data')).default;
      const clean = new FormDataNode();

      for (const [key, value] of incoming.entries()) {
        if (key === "images" || key.startsWith("images[")) {
          console.warn(`[user-account PATCH] Stripped disallowed field: ${key}`);
          continue;
        }
        
        if (value instanceof File) {
          console.log(`[user-account PATCH] Processing file field "${key}":`, value.name, value.size, value.type);
          // Convert File to Buffer for form-data
          const buffer = Buffer.from(await value.arrayBuffer());
          clean.append(key, buffer, {
            filename: value.name,
            contentType: value.type,
          });
        } else {
          // Regular string fields
          console.log(`[user-account PATCH] Processing string field "${key}":`, String(value).substring(0, 50));
          clean.append(key, value as string);
        }
      }
      
      dataToForward = clean;
      // form-data library will set the correct Content-Type with boundary
      const formHeaders = clean.getHeaders();
      console.log('[user-account PATCH] Form headers:', formHeaders);
      Object.assign(forwardHeaders, formHeaders);
    } else {
      dataToForward = await req.json();
      forwardHeaders["Content-Type"] = "application/json";
    }

    console.log('[user-account PATCH] Forwarding to Django with headers:', Object.keys(forwardHeaders));
    
    const response = await axios.patch(DJANGO_ENDPOINT, dataToForward, {
      headers: forwardHeaders,
    });

    console.log('[user-account PATCH] Django response status:', response.status);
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
