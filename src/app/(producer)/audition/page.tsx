import AuditionsPage from "@/features/audition/Auditions";
import ScriptTopbar from "@/components/home/script_topbar";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";

export default async function ScriptPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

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
