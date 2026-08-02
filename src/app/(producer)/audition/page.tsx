import AuditionsPage from "@/features/audition/Auditions";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { AuditionTopbarSlot } from "./AuditionTopbarSlot";

export default async function ScriptPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

  return (
    <>
      <AuditionTopbarSlot />
      <main className="flex-1  z-10 overflow-y-auto ">
        <AuditionsPage user={user} />
      </main>
    </>
  );
}
