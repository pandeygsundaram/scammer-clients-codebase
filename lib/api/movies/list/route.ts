import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productionHouseId =
      searchParams.get("productionHouseId") ||
      "33333333-3333-3333-3333-333333333333";

    const DJANGO_BASE_URL =
      process.env.DJANGO_BASE_URL ||
      "https://django-backend-to6oqnny4a-el.a.run.app";

    const url = `${DJANGO_BASE_URL}/api/movies/list/?production_house_id=${encodeURIComponent(
      productionHouseId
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

    const normalized = movies.map((movie: any) => ({
      id: movie.id,
      projectName: movie.title || movie.projectName || movie.name,
      image: movie.display_picture || movie.image || "/movieplaceholder.jpg",
      created: movie.created_at || movie.created || new Date().toISOString(),
    }));

    return NextResponse.json({ ok: true, movies: normalized });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
