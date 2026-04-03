import { NextResponse } from "next/server";
import axios from "axios";

const DJANGO_BASE_URL =
  process.env.DJANGO_BASE_URL ||
  "https://django-backend-to6oqnny4a-el.a.run.app";

/**
 * POST /api/movies-auth/send-otp
 * Body: { mobile: string }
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

    const url = `${DJANGO_BASE_URL.replace(/\/$/, "")}/api/users/send_login_otp/`;
    console.log("📱 Django send OTP (Axios) ->", url, { mobile });

    try {
      const response = await axios.post(url, { mobile }, {
        headers: { "Content-Type": "application/json" },
        timeout: 30000,
      });
      
      return NextResponse.json(response.data, { status: response.status });
    } catch (err: any) {
      if (err.response) {
        console.log("📱 Django send OTP response error:", err.response.status, err.response.data);
        return NextResponse.json(err.response.data, { status: err.response.status });
      }
      throw err;
    }
  } catch (error: any) {
    console.error("❌ Django send OTP proxy error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Django send OTP proxy failed",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
