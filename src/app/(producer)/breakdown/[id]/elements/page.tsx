import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from "@/lib/screenplay/screenplay";
import { notFound, redirect } from "next/navigation";
import {
  getAllElementListingV2,
  getElementCategories,
  getScreenplayIdWithBreakdown,
  getDepartmentOptions,
  getSubdepartmentList,
  getAgencyListing,
  getEquipmentCategoryOptions,
  type AllElementListingItem,
} from "@/lib/breakdown/breakdown";
import { GROUPED_CATEGORIES } from "@/lib/breakdown/constants";
import ElementsTable from "@/components/breakdown/ElementsTable";
import { BreakdownTopbarSlot } from "../BreakdownTopbarSlot";

export default async function ElementsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");
  // The silent refresh flags the session when the refresh token is dead
  // (expired or blacklisted after a re-login elsewhere). Without this, the page
  // would proceed with a stale access token and every data fetch would 401.
  // Send the user to re-authenticate instead.
  if ((session as any).error === "RefreshAccessTokenError") redirect("/auth/login");

  const { id } = await params;
  const movies = await getMovieById(id);
  const movie = Array.isArray(movies) ? movies[0] : movies;
  if (!movie) return notFound();

  const screenplays = await getAllScreenplays({ movieId: id });
  const screenplayId = await getScreenplayIdWithBreakdown(id);
  const activeScreenplayId =
    screenplayId ||
    (Array.isArray(screenplays) && screenplays.length > 0
      ? screenplays[0].id
      : null);

  if (!activeScreenplayId) {
    return (
      <>
        <BreakdownTopbarSlot
          projectName={movie.projectName}
          pageName="Elements"
          movieId={movies[0].id}
        />
        <div className="p-6 text-sm text-gray-500">
          No screenplay available. Create or import a screenplay first.
        </div>
      </>
    );
  }

  const [rawCategories, rawElements, departmentOptions, subdepartments, agencies, equipmentCategories] = await Promise.all([
    getElementCategories(activeScreenplayId ?? undefined),
    getAllElementListingV2(activeScreenplayId),
    getDepartmentOptions(),
    getSubdepartmentList(),
    getAgencyListing(),
    getEquipmentCategoryOptions(),
  ]);


  const categories = rawCategories as Array<{ id: string; name: string; default_color: string | null; icon?: string | null }>;

  const colorMap = new Map(categories.map((c) => [c.id, c.default_color ?? '#94a3b8']));

  let elementIndex = 0;

  // Crew and Rental come back two levels deep - Departments/Agencies at the top
  // with their members/items in `children`. Flatten both levels into rows and
  // keep `parentId` / `parentName` so the table can group by department.
  const toRow = (
    el: AllElementListingItem,
    category: { id: string; name: string },
    parent: AllElementListingItem | null,
  ) => ({
    index: elementIndex++,
    id: el.id,
    name: el.name,
    categoryId: category.id,
    categoryName: category.name,
    color: colorMap.get(category.id) ?? '#94a3b8',
    parentId: parent?.id ?? null,
    parentName: parent?.name ?? null,
    isParent: !parent && GROUPED_CATEGORIES.includes(category.name.toLowerCase()),
    taggedScenes: el.tags.map((tag) => ({
      tagId: tag.id,
      breakdownId: tag.breakdown.id,
      sceneNumber: tag.breakdown.scene_number,
      sceneLabel: tag.breakdown.scene_description ?? null,
    })),
    script: el.script.map((s) => ({
      breakdownId: s.breakdown_id,
      heading: s.heading,
      nodes: s.nodes as Array<{ id: string; type: string; children: { text: string }[]; sceneLabel?: string }>,
      characters: s.characters,
    })),
    notes: el.notes ?? undefined,
    element_number: el.element_number != null ? String(el.element_number) : null,
    element_unique: el.element_unique ?? null,
    image: el.image ?? null,
    linked: el.linked ?? null,
    default_qty: el.default_qty ?? null,
    sub_category: el.sub_category ?? null,
  });

  const elements = rawElements.flatMap((category) =>
    category.elements.flatMap((el) => [
      toRow(el, category, null),
      ...(el.children ?? []).map((child) => toRow(child, category, el)),
    ])
  );

return (
    <>
      <BreakdownTopbarSlot
        projectName={movie.projectName}
        pageName="Elements"
        movieId={movies[0].id}
      />
      {/* No overflow-hidden here: the page itself scrolls, which is what lets
          the sub header and category sidebar stay sticky. */}
      <div className="flex-1 flex flex-col min-h-0">
        <ElementsTable
          elements={elements as any[]}
          categories={categories as any[]}
          movieId={id}
          screenplayId={activeScreenplayId}
          departmentOptions={departmentOptions.map((d) => ({ id: d.id, name: d.name }))}
          roleSuggestions={subdepartments.map((s) => s.name).filter(Boolean)}
          agencyOptions={agencies
            .map((a) => ({ id: a.id, name: a.brand_name ?? a.registered_name ?? a.screen_name ?? '' }))
            .filter((a) => !!a.name)}
          equipmentCategories={equipmentCategories}
        />
      </div>
    </>
  );
}