// app/api/movies-auth/send-otp/route.ts
import { NextResponse } from "next/server";

const DJANGO_BASE_URL =
  process.env.DJANGO_BASE_URL ||
  "https://django-backend-to6oqnny4a-el.a.run.app";

/**
 * POST /api/movies-auth/send-otp
 * Body: { mobile: string }
 *
 * Proxies request to Django backend:
 *   POST {DJANGO_BASE_URL}/api/users/send_login_otp/
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const mobile = body?.mobile;

    if (!mobile) {
      return NextResponse.json(
        { success: false, message: "mobile is required" },
        { status: 400 }
      );
    }

    const url = `${DJANGO_BASE_URL.replace(
      /\/$/,
      ""
    )}/api/users/send_login_otp/`;

    console.log("📱 Django send OTP ->", url, { mobile });

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mobile,
      }),
    });

    const text = await resp.text();

    let json: Record<string, unknown> = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = { raw: text };
    }

    console.log("📱 Django send OTP response:", resp.status, json);

    return NextResponse.json(json, { status: resp.status });
  } catch (error) {
    console.error("❌ Django send OTP proxy error:", error);

    const errorMessage = error instanceof Error ? error.message : String(error);

    return NextResponse.json(
      {
        success: false,
        message: "Django send OTP proxy failed",
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}