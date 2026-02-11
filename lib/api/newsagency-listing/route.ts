import { NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/api/config";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization"); // "Bearer xyz"
    if (!authHeader) {
      return NextResponse.json({ message: "Missing Authorization header" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);

    const backendUrl =
      `${API_BASE_URL}/api/newspaper/newsagency-listing/?` + searchParams.toString();

    const res = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Proxy failed" }, { status: 500 });
  }
}