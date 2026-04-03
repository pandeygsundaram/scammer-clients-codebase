import { auth } from "@/lib/auth/authConfig";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import ProjectSubscribe from "@/features/movies/components/ProjectSubscribe";

export default async function ProducerSubscribe({
  searchParams,
}: {
  searchParams: Promise<{ movie_id?: string }>;
}) {
  const session = await auth();
  const user = session!.user;

  const params = await searchParams;
  const movieId = params.movie_id;

  return (
    <div className="flex min-h-screen text-gray-800">
      <Sidebar active="Movies" />
      <div className="flex-1 flex flex-col md:ml-[216px] bg-gray-50">
        <Topbar name={user.name!} />
        <ProjectSubscribe movieId={movieId} />
      </div>
    </div>
  );
}
