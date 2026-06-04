import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import ProjectsIntro from "@/features/movies/components/ProjectsIntro";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

export default async function MoviesCreateNewPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");
  const user = session.user;

  return (
    <>
      <DefaultTopbarRegistrar />
      <ProjectsIntro />
    </>
  );
}
