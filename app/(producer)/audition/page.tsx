import AuditionsPage from "@/components/auditions/Auditions";
import ScriptTopbar from "@/components/home/script_topbar";
import ScriptIntro from "@/components/scriptwriting/ScriptIntro";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { notFound, redirect } from "next/navigation";

export default async function ScriptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <>
      <ScriptTopbar
        name={user.name!}
        user={user}
        projectName="Auditions"
        mode="audition"
        auditionTab="pipeline"
      />

      <main className="flex-1">
        <AuditionsPage user={user} />
      </main>
    </>
  );
}
