import { NextResponse } from "next/server";
import axios from "axios";
import { API_BASE_URL } from "@/lib/api/config";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ message: "Missing Authorization header" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const backendUrl = `${API_BASE_URL}/api/newspaper/newsagency-listing/`;

    const response = await axios.get(backendUrl, {
      params: Object.fromEntries(searchParams.entries()),
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
    });

    return NextResponse.json(response.data, { status: response.status });
  } catch (err: any) {
    if (err.response) {
      return NextResponse.json(err.response.data, { status: err.response.status });
    }
    return NextResponse.json({ message: err?.message || "Proxy failed" }, { status: 500 });
  }
}
