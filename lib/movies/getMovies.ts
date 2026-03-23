// lib/movies/getMovies.ts
"use server";

import { redirect } from "next/navigation";
import { auth } from "../auth/authConfig";
import { getMovies as getMoviesFromDjango } from "./moviesServer";
import type { MovieQueryResult } from "@/types/screenplay";
import type { Session } from "next-auth";

// Extend the Session type to include accessToken
interface ExtendedSession extends Session {
  accessToken?: string;
}

// Extend the User type to include id
interface ExtendedUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

// Define the Django movie response type
interface DjangoMovie {
  id: string;
  projectName?: string;
  title?: string;
  posterUrl?: string;
  image?: string;
  productionHouseId: string;
  productionHouseName?: string;
  created: string;
  active_movie_plans: string;
}

export async function getMovies(
  productionHouseId?: string,
): Promise<MovieQueryResult[]> {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }

  const token = (session as ExtendedSession)?.accessToken;
  if (!token) throw new Error("No access token");

  const prodId = productionHouseId || (user as ExtendedUser).id;
  const movies = await getMoviesFromDjango(prodId, token);

  // Normalize Django response to expected format
  return movies.map((movie: DjangoMovie) => {
    const imageUrl = movie.posterUrl || movie.image || "";
    const isDefaultUrl = imageUrl && /\/default($|\?)/.test(imageUrl);
    const image =
      !imageUrl || imageUrl === "default" || isDefaultUrl
        ? "/movieplaceholder.jpg"
        : imageUrl;

    return {
      id: movie.id,
      projectName: movie.projectName || movie.title || "",
      image,
      productionHouseId: movie.productionHouseId as string,
      productionHouseName: (movie.productionHouseName || "") as string,
      created: movie.created as string,
      active_movie_plans: movie.active_movie_plans,
    };
  });
}
