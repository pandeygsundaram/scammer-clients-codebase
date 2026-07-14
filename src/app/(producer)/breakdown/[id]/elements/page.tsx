import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from "@/lib/screenplay/screenplay";
import { notFound, redirect } from "next/navigation";
import {
  getAllElementListingV2,
  getElementCategories,
  getScreenplayIdWithBreakdown,
} from "@/lib/breakdown/breakdown";
import ElementsTable from "@/components/breakdown/ElementsTable";
import { BreakdownTopbarSlot } from "../BreakdownTopbarSlot";

export default async function ElementsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");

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

  const [rawCategories, rawElements] = await Promise.all([
    getElementCategories(activeScreenplayId ?? undefined),
    getAllElementListingV2(activeScreenplayId),
  ]);


  const categories = rawCategories as Array<{ id: string; name: string; default_color: string | null; icon?: string | null }>;

  const colorMap = new Map(categories.map((c) => [c.id, c.default_color ?? '#94a3b8']));

  let elementIndex = 0;
  const elements = rawElements.flatMap((category) =>
    category.elements.map((el) => ({
      index: elementIndex++,
      id: el.id,
      name: el.name,
      categoryId: category.id,
      categoryName: category.name,
      color: colorMap.get(category.id) ?? '#94a3b8',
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
      linked: el.linked ?? null,
    }))
  );

return (
    <>
      <BreakdownTopbarSlot
        projectName={movie.projectName}
        pageName="Elements"
        movieId={movies[0].id}
      />
      <div className="flex-1 overflow-hidden">
        <ElementsTable
          elements={elements as any[]}
          categories={categories as any[]}
          movieId={id}
          screenplayId={activeScreenplayId}
        />
      </div>
    </>
  );
}