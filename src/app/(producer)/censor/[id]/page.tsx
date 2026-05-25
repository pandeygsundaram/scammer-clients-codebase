import CensorEditor from "@/components/censor/CensorEditor";
import {
  getAllCensorRows,
  initCensorScriptFromScreenplay,
  saveCensorBatch,
} from "@/lib/screenplay/censor_script";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from "@/lib/screenplay/screenplay";
import { notFound, redirect } from "next/navigation";
import type { Screenplay, CensorScriptRow } from "@/types/screenplay";
import { ScriptTopbarSlot } from "../../script/[id]/ScriptTopbarSlot";

export default async function ScriptPage({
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

  // fetch screenplays for this movie
  const screenplays = (await getAllScreenplays({
    movieId: id,
  })) as Screenplay[];

  // If we have screenplays, redirect to the most recently-updated one
  if (!screenplays || screenplays.length == 0) {
    redirect(`/movies`);
  }

  const selectedScreenplay =
    screenplays && screenplays.length ? screenplays[0] : null;

  const existingRows = await getAllCensorRows(selectedScreenplay!.id);

  let initialEntries: CensorScriptRow[] = [];
  let didAutoPrefill = false;

  if (existingRows && existingRows.length > 0) {
    initialEntries = existingRows;
  } else {
    initialEntries = await initCensorScriptFromScreenplay(
      selectedScreenplay!.id
    );
    didAutoPrefill = true;
  }

  return (
    <>
      <ScriptTopbarSlot
        projectName={movie.projectName}
        pageName="Censor Script"
        movieId={id}
        scriptId={screenplays[0].id}
      />

      {/* hidden sync form - submitted programmatically by client-side confirm in the editor */}
      <form
        id="sync-from-screenplay-form"
        action={async () => {
          "use server";
          await initCensorScriptFromScreenplay(selectedScreenplay!.id);
          const url = new URL(`/censor/${id}`, "http://localhost");
          url.searchParams.set("synced", "1");
          return redirect(url.pathname + url.search);
        }}
        className="hidden"
      >
        <input type="hidden" name="confirm" value="1" />
      </form>

      {/* main save form: Save button in the editor submits here */}
      <form
        action={async (formData: FormData) => {
          "use server";
          if (!selectedScreenplay) throw new Error("No screenplay selected");
          const entriesJson = formData.get("entries");
          const entries = entriesJson ? JSON.parse(String(entriesJson)) : [];
          await saveCensorBatch(selectedScreenplay!.id, entries);
          const url = new URL(`/censor/${id}`, "http://localhost");
          url.searchParams.set("saved", "1");
          return redirect(url.pathname + url.search);
        }}
        className="w-full"
      >
        <CensorEditor
          initialEntries={initialEntries}
          screenplayTitle={selectedScreenplay?.title}
          screenplayMeta={selectedScreenplay?.logline || movie.projectName}
          didAutoPrefill={didAutoPrefill}
        />
      </form>
    </>
  );
}
