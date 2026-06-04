import { auth } from "@/lib/auth/authConfig";
import { cookies } from "next/headers";
import ViewMovies from "@/features/movies/components/ViewMovies";
import { getMoviesPaginated, type MoviesPagination } from "@/lib/movies/getMovies";
import type { ExtendedSession, MovieQueryResult } from "@/types/screenplay";
import type { MoviesListSort, MoviesListStatus } from "@/lib/apiRoutes";
import ProjectsIntro from "@/features/movies/components/ProjectsIntro";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

type Search = string | string[] | undefined;

function asString(v: Search): string | undefined {
  if (typeof v === "string" && v.length) return v;
  return undefined;
}

const ALLOWED_SORTS: ReadonlyArray<MoviesListSort> = [
  "recent_view",
  "oldest",
  "recently_edited",
  "alphabetical",
  "reverse_alphabetical",
];
const ALLOWED_STATUSES: ReadonlyArray<MoviesListStatus> = [
  "in_progress",
  "completed",
];

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: Search;
    sort?: Search;
    status?: Search;
    page?: Search;
  }>;
}) {
  const session = await auth();
  const user = session?.user;

  if (!user?.name) {
    return <div>Loading...</div>;
  }

  const sp = await searchParams;
  const search = asString(sp.search);
  const sortRaw = asString(sp.sort);
  const statusRaw = asString(sp.status);
  const pageRaw = asString(sp.page);

  // Validate enums — anything unknown is silently dropped (treated as no
  // filter) so a tampered URL can't push an invalid `sort=DROP TABLE` etc.
  const sort = (ALLOWED_SORTS as readonly string[]).includes(sortRaw ?? "")
    ? (sortRaw as MoviesListSort)
    : undefined;
  const status = (ALLOWED_STATUSES as readonly string[]).includes(statusRaw ?? "")
    ? (statusRaw as MoviesListStatus)
    : undefined;
  const page = pageRaw ? Number(pageRaw) || undefined : undefined;

  // Persisted view/sort/status from cookies. URL params (when present) win
  // over cookies, so shared links and back/forward still work; cookies act
  // as the user's "last choice" default when landing on a bare /movies URL.
  const cookieStore = await cookies();
  const viewCookie = cookieStore.get("movies_view")?.value;
  const initialView: "grid" | "list" = viewCookie === "list" ? "list" : "grid";

  const sortCookieRaw = cookieStore.get("movies_sort")?.value;
  const cookieSort = (ALLOWED_SORTS as readonly string[]).includes(
    sortCookieRaw ?? "",
  )
    ? (sortCookieRaw as MoviesListSort)
    : undefined;

  const statusCookieRaw = cookieStore.get("movies_status")?.value;
  const cookieStatus = (ALLOWED_STATUSES as readonly string[]).includes(
    statusCookieRaw ?? "",
  )
    ? (statusCookieRaw as MoviesListStatus)
    : undefined;

  // URL > cookie > nothing. Applied to both the data fetch and the
  // dropdown display values (so the SELECT shows the persisted choice).
  const effectiveSort = sort ?? cookieSort;
  const effectiveStatus = status ?? cookieStatus;

  let movies: MovieQueryResult[] = [];
  let pagination: MoviesPagination | null = null;
  try {
    const result = await getMoviesPaginated({
      search,
      sort: effectiveSort,
      status: effectiveStatus,
      page,
    });
    movies = result.items;
    pagination = result.pagination;
  } catch (e) {
    console.error("Failed to fetch movies:", e);
  }

  const displayMovies =
    movies.map((m) => ({
      id: String(m.id),
      title: m.projectName ?? "Untitled",
      production_house: m.productionHouseId ?? undefined,
      display_picture: m.image ?? undefined,
      created_at: m.created ?? undefined,
      productionHouseName: m.productionHouseName ?? undefined,
      active_movie_plans: m.active_movie_plans,
    })) || [];

  // ProjectsIntro is the "you have nothing yet" empty state — only show it
  // when the user truly has no projects, NOT when they filtered into an
  // empty result. Otherwise the filter dropdowns would disappear.
  const hasFilters = !!(
    search ||
    effectiveSort ||
    effectiveStatus ||
    page
  );
  const showIntro = !hasFilters && displayMovies.length === 0;

  return (
    <>
      <DefaultTopbarRegistrar />
      {showIntro ? (
        <ProjectsIntro />
      ) : (
        <main className="flex-1 p-6 overflow-y-auto">
          <ViewMovies
            movies={displayMovies}
            initialView={initialView}
            initialSort={effectiveSort ?? ""}
            initialStatus={effectiveStatus ?? ""}
            pagination={pagination ?? undefined}
          />
        </main>
      )}
    </>
  );
}
