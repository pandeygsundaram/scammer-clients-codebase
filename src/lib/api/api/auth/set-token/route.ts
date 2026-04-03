// lib/api/api/auth/set-token/route.ts
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const token = body?.token as string | undefined;
    const user = body?.user ?? null;

    if (!token) {
      return NextResponse.json({ ok: false, message: "Missing token" }, { status: 400 });
    }

    const res = NextResponse.json({ ok: true });

    // httpOnly token (server can read, client JS can't)
    res.cookies.set("cineartery_auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    // optional: store user info too (non-httpOnly ok)
    res.cookies.set("cineartery_user", JSON.stringify(user ?? {}), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Error";
    return NextResponse.json({ ok: false, message: errorMessage }, { status: 500 });
  }
}
