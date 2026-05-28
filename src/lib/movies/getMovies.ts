// lib/movies/getMovies.ts
"use server";

import { redirect } from "next/navigation";
import { auth } from "../auth/authConfig";
import { getMovies as getMoviesFromDjango } from "./moviesServer";
import type { MoviesListParams } from "../apiRoutes";
import type { MovieQueryResult } from "@/types/screenplay";
import type { Session } from "next-auth";

interface ExtendedSession extends Session {
  accessToken?: string;
}

/**
 * Shape of a single movie row returned by `/api/movies/movies-list/`.
 * Fields kept optional so the type also accepts the legacy bare-array
 * response shape if the backend ever flips back.
 */
interface DjangoMovie {
  id: string;
  title?: string;
  display_picture?: string | null;
  created_at?: string;
  updated_at?: string;
  production_details?: {
    id?: string;
    registered_name?: string | null;
  };
  collaborators?: {
    count?: number;
    recent?: unknown[];
  };
  active_movie_plans?: unknown;
}

export async function getMovies(
  opts?: MoviesListParams,
): Promise<MovieQueryResult[]> {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }

  const token = (session as ExtendedSession)?.accessToken;
  if (!token) throw new Error("No access token");

  const response: any = await getMoviesFromDjango(opts);

  // Backend envelopes the paginated list under `data.results`:
  //   { status_code, status, message, data: { count, results: [...] } }
  // Defensive: also accept a bare array or a DRF `{ results: [...] }`.
  const payload = response?.data ?? response;
  const movies: DjangoMovie[] = Array.isArray(payload)
    ? payload
    : payload?.results ?? [];

  return movies.map(normalizeMovie);
}

/**
 * Map a single Django movie row to the normalised `MovieQueryResult` the
 * UI consumes. Shared by `getMovies` and `getMoviesPaginated`.
 */
function normalizeMovie(movie: DjangoMovie): MovieQueryResult {
  const imageUrl = movie.display_picture || "";
  const isDefaultUrl = imageUrl && /\/default($|\?)/.test(imageUrl);
  const image =
    !imageUrl || imageUrl === "default" || isDefaultUrl
      ? "/movieplaceholder.jpg"
      : imageUrl;

  return {
    id: movie.id,
    projectName: movie.title || "",
    image,
    productionHouseId: movie.production_details?.id ?? "",
    productionHouseName: movie.production_details?.registered_name ?? "",
    created: movie.created_at ?? "",
    active_movie_plans: movie.active_movie_plans as any,
  };
}

/**
 * Pagination metadata exposed to UI. Computed from the backend's response
 * envelope (`data.count`, `data.total_count`, `data.page.next`, `data.page.previous`).
 */
export interface MoviesPagination {
  /** Items on the current page (server-reported). */
  count: number;
  /** Total items across all pages. */
  totalCount: number;
  /** 1-based current page number. */
  page: number;
  /** Next page number, or null if this is the last page. */
  nextPage: number | null;
  /** Previous page number, or null if this is the first page. */
  prevPage: number | null;
  /** Total pages. Derived from totalCount and the inferred page size. */
  totalPages: number;
}

export interface MoviesPage {
  items: MovieQueryResult[];
  pagination: MoviesPagination;
}

/**
 * Same data as `getMovies`, but ALSO surfaces pagination metadata so a
 * caller can render Prev/Next controls. Only `/movies/page.tsx` needs
 * this today; the other callers can keep using `getMovies` for the bare
 * array.
 */
export async function getMoviesPaginated(
  opts?: MoviesListParams,
): Promise<MoviesPage> {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }

  const token = (session as ExtendedSession)?.accessToken;
  if (!token) throw new Error("No access token");

  const response: any = await getMoviesFromDjango(opts);
  const payload = response?.data ?? response;

  const rawMovies: DjangoMovie[] = Array.isArray(payload)
    ? payload
    : payload?.results ?? [];
  const items = rawMovies.map(normalizeMovie);

  const count = typeof payload?.count === "number" ? payload.count : items.length;
  const totalCount =
    typeof payload?.total_count === "number" ? payload.total_count : count;
  const currentPage = opts?.page ?? 1;
  const nextPage =
    typeof payload?.page?.next === "number" ? payload.page.next : null;
  const prevPage =
    typeof payload?.page?.previous === "number" ? payload.page.previous : null;

  // Page-size inference: when `nextPage` exists, the current page is full,
  // so its `count` is the page size. On the last page we can't reliably
  // infer page size from this response alone, but the totalPages is
  // exactly the current page (since there is no next).
  const pageSize = nextPage !== null ? Math.max(count, 1) : count || 1;
  const totalPages =
    nextPage !== null
      ? Math.max(currentPage, Math.ceil(totalCount / pageSize))
      : currentPage;

  return {
    items,
    pagination: { count, totalCount, page: currentPage, nextPage, prevPage, totalPages },
  };
}
