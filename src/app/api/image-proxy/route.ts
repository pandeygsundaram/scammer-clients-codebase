import { NextRequest } from "next/server";
import axios from "axios";

export async function GET(req: NextRequest) {
  const imageUrl = req.nextUrl.searchParams.get("url");

  if (!imageUrl) {
    return new Response("Missing image url", { status: 400 });
  }

  // Basic safety check
  if (!imageUrl.startsWith("http")) {
    return new Response("Invalid image url", { status: 400 });
  }

  try {
    const response = await axios.get(imageUrl, {
      headers: {
        "User-Agent": "NextImageProxy",
      },
      responseType: 'arraybuffer',
      timeout: 10000,
    });

    const contentType = response.headers["content-type"] || "image/jpeg";

    return new Response(response.data, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error: any) {
    console.error("Image proxy error:", error.message);
    return new Response("Error fetching image", { status: 500 });
  }
}
