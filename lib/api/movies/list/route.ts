// lib/api/movies/list/route.ts

import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productionHouseId = searchParams.get("productionHouseId");
    if (!productionHouseId) {
      return NextResponse.json(
        { ok: false, error: "Production house ID is required" },
        { status: 400 }
      );
    }

    const DJANGO_BASE_URL = process.env.DJANGO_BASE_URL;

    const url = `${DJANGO_BASE_URL}/api/movies/list/?production_house_id=${encodeURIComponent(
      productionHouseId as string
    )}`;

    const r = await fetch(url, { cache: "no-store" });

    if (!r.ok) {
      const text = await r.text();
      return NextResponse.json(
        { ok: false, status: r.status, error: text },
        { status: 500 }
      );
    }

    const data = await r.json();
    const movies = Array.isArray(data) ? data : data.results || [];

    const normalized = movies.map((movie: unknown) => {
      if (typeof movie !== 'object' || movie === null) {
        return {
          id: '',
          projectName: 'Unknown',
          image: '/movieplaceholder.jpg',
          created: new Date().toISOString(),
        };
      }

      const movieObj = movie as Record<string, unknown>;

      return {
        id: movieObj.id as string,
        projectName: (movieObj.title || movieObj.projectName || movieObj.name) as string,
        image: (movieObj.display_picture || movieObj.image || "/movieplaceholder.jpg") as string,
        created: (movieObj.created_at || movieObj.created || new Date().toISOString()) as string,
      };
    });

    return NextResponse.json({ ok: true, movies: normalized });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    return NextResponse.json(
      { ok: false, error: errorMessage },
      { status: 500 }
    );
  }
}