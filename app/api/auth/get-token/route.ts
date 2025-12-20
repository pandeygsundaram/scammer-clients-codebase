// app/api/auth/get-token/route.ts
import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { Session } from "next-auth";

interface ExtendedSession extends Session {
  accessToken?: string;
}

export async function GET() {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const extendedSession = session as ExtendedSession;
    const token = extendedSession.accessToken;

    if (!token) {
      return NextResponse.json(
        { error: "No access token found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Error getting token:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

