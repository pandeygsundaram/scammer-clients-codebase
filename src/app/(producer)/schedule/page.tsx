import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import ScheduleTopbar from "@/components/schedule/ScheduleTopbar";
import ScheduleWelcome from "@/components/schedule/ScheduleWelcome";

export default async function SchedulePage() {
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
        <ScheduleWelcome />
      </main>
    </>
  );
}
