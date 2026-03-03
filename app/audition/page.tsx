import AuditionsPage from "@/components/auditions/Auditions";
import ScriptSidebar from "@/components/home/script_sidebar";
import ScriptTopbar from "@/components/home/script_topbar";
import ScriptIntro from "@/components/scriptwriting/ScriptIntro";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";

export default async function ScriptPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <ScriptSidebar active="Audition" />

      <div className="flex-1 flex flex-col md:ml-[216px]">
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
      </div>
    </div>
  );
}
