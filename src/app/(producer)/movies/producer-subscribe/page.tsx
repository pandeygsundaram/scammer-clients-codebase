import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import ProjectSubscribe from "@/features/movies/components/ProjectSubscribe";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

export default async function ProducerSubscribe({
  searchParams,
}: {
  searchParams: Promise<{ movie_id?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");
  const user = session.user;

  const params = await searchParams;
  const movieId = params.movie_id;

  return (
    <>
      <DefaultTopbarRegistrar />
      <ProjectSubscribe movieId={movieId} />
    </>
  );
}
