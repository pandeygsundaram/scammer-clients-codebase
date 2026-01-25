// import { NextRequest } from "next/server";

// export async function GET(req: NextRequest) {
//   const imageUrl = req.nextUrl.searchParams.get("url");

//   if (!imageUrl) {
//     return new Response("Missing image url", { status: 400 });
//   }

//   // Basic safety check
//   if (!imageUrl.startsWith("http")) {
//     return new Response("Invalid image url", { status: 400 });
//   }

//   try {
//     const imageRes = await fetch(imageUrl, {
//       headers: {
//         "User-Agent": "NextImageProxy",
//       },
//       cache: "force-cache",
//     });

//     if (!imageRes.ok) {
//       return new Response("Failed to fetch image", { status: 404 });
//     }

//     const contentType = imageRes.headers.get("content-type") || "image/jpeg";

//     return new Response(imageRes.body, {
//       headers: {
//         "Content-Type": contentType,
//         "Cache-Control": "public, max-age=86400",
//       },
//     });
//   } catch {
//     return new Response("Error fetching image", { status: 500 });
//   }
// }
