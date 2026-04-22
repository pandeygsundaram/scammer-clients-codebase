import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import ScheduleTopbar from "@/components/schedule/ScheduleTopbar";
import StripBoardDashboard from "@/components/schedule/stripboard/StripBoardDashboard";

export default async function StripBoardDashboardPage() {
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
      <main className="flex flex-col overflow-hidden" style={{ height: "calc(100vh - 60px)" }}>
        <StripBoardDashboard />
      </main>
    </>
  );
}
