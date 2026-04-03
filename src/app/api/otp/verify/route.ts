import { NextResponse } from "next/server";
import axios from "axios";

/**
 * Plain API route: verifies OTP with Django and returns the response.
 * Session creation is done by the client via signIn("credentials", ...)
 * which hits the main NextAuth route at /api/auth/[...nextauth].
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mobile, otp } = body ?? {};
    if (!mobile || !otp) {
      return NextResponse.json(
        { error: "Missing mobile or otp" },
        { status: 400 }
      );
    }

    const base = process.env.DJANGO_BASE_URL;
    if (!base) {
      return NextResponse.json(
        { error: "Server misconfiguration" },
        { status: 500 }
      );
    }

    try {
      const url = `${base.replace(/\/$/, "")}/api/users/login/`;
      const response = await axios.post(url, { mobile, otp }, {
        headers: { "Content-Type": "application/json" },
        timeout: 30000,
      });

      return NextResponse.json(response.data);
    } catch (err: any) {
      if (err.response) {
        return NextResponse.json(err.response.data ?? { error: "Verification failed" }, {
          status: err.response.status,
        });
      }
      throw err;
    }
  } catch (error) {
    console.error("OTP verify error:", error);
    return NextResponse.json(
      { error: "Verification failed" },
      { status: 500 }
    );
  }
}
