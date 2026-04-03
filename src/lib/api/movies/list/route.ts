import { NextResponse } from "next/server";
import axios from "axios";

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

    try {
      const response = await axios.get(url, {
        headers: { "Cache-Control": "no-cache" },
        timeout: 15000,
      });

      const data = response.data;
      const movies = Array.isArray(data) ? data : data.results || [];

      const normalized = movies.map((movie: any) => {
        if (typeof movie !== 'object' || movie === null) {
          return {
            id: '',
            projectName: 'Unknown',
            image: '/movieplaceholder.jpg',
            created: new Date().toISOString(),
          };
        }

        return {
          id: movie.id as string,
          projectName: (movie.title || movie.projectName || movie.name) as string,
          image: (movie.display_picture || movie.image || "/movieplaceholder.jpg") as string,
          created: (movie.created_at || movie.created || new Date().toISOString()) as string,
        };
      });

      return NextResponse.json({ ok: true, movies: normalized });
    } catch (err: any) {
      if (err.response) {
        return NextResponse.json(
          { ok: false, status: err.response.status, error: err.response.data },
          { status: 500 }
        );
      }
      throw err;
    }
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, error: error.message || "Unknown error" },
      { status: 500 }
    );
  }
}
