// app/api/movies-auth/verify/route.ts
import { NextResponse } from "next/server";

const MOVIES_BASE_URL =
  process.env.NEXT_PUBLIC_MOVIES_BASE_URL ||
  "https://api.dev.cineartery.com";

/**
 * POST /api/movies-auth/verify
 * Body: { mobile: string, otp: string }
 *
 * Proxies request to:
 *   POST {MOVIES_BASE_URL}/api/users/verify_login_otp/
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const mobile = body?.mobile;
    const otp = body?.otp;

    if (!mobile || !otp) {
      return NextResponse.json(
        { success: false, message: "mobile and otp are required" },
        { status: 400 }
      );
    }

    const url = `${MOVIES_BASE_URL.replace(
      /\/$/,
      ""
    )}/api/users/verify_login_otp/`;

    console.log("🎬 Movies OTP verify ->", url, { mobile });

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mobile,
        otp,
      }),
    });

    const text = await resp.text();

    let json: any = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = { raw: text };
    }

    console.log("🎬 Movies verify response:", resp.status, json);

    // Ensure consistent response format
    if (resp.ok && json.data) {
      return NextResponse.json({
        success: true,
        message: json.message || "Verification successful",
        data: {
          token: json.data.token || json.data.access_token,
          ...json.data
        }
      }, { status: 200 });
    }

    return NextResponse.json(json, { status: resp.status });
  } catch (error: any) {
    console.error("❌ Movies verify proxy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Movies verify proxy failed",
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}