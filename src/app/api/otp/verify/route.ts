import { NextResponse } from "next/server";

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

    const res = await fetch(`${base.replace(/\/$/, "")}/api/users/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile, otp }),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(data ?? { error: "Verification failed" }, {
        status: res.status,
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("OTP verify error:", error);
    return NextResponse.json(
      { error: "Verification failed" },
      { status: 500 }
    );
  }
}
