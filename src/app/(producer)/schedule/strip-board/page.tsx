import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import ScheduleTopbar from "@/components/schedule/ScheduleTopbar";
import StripBoardWelcome from "@/components/schedule/stripboard/StripBoardWelcome";

export default async function StripBoardPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  const user = session.user;

  return (
    <>
      <ScheduleTopbar
        name={user.name ?? "Sam"}
        projectName="Project Name"
        version="V2"
        notificationCount={6}
      />
      <main className="flex-1 p-6">
        <StripBoardWelcome />
      </main>
    </>
  );
}
