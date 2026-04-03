import { auth } from "@/lib/auth/authConfig";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import ProjectsIntro from "@/features/movies/components/ProjectsIntro";

export default async function MoviesCreateNewPage() {
  const session = await auth();
  const user = session!.user;

  return (
    <div className="flex min-h-screen text-gray-800">
      <Sidebar active="Movies" />
      <div className="flex-1 flex flex-col md:ml-[216px] bg-gray-50">
        <Topbar name={user.name!} />
        <ProjectsIntro />
      </div>
    </div>
  );
}
