// app/api/auth/get-token/route.ts
import { auth } from "@/lib/auth/authConfig";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    // The silent-refresh in the jwt callback flags this when the refresh token
    // is exhausted/invalid - the user must log in again.
    if ((session as any).error === "RefreshAccessTokenError") {
      return NextResponse.json(
        { error: "Session expired" },
        { status: 401 }
      );
    }

    // Access the token from the session
    const token = (session as any).accessToken;

    if (!token) {
      console.log('No access token in session');
      return NextResponse.json(
        { error: "No access token found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ token, sessionKey: (session as any).sessionKey ?? null });
  } catch (error) {
    console.error("Error getting token:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
