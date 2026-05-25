import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import StripBoardDashboard from "@/components/schedule/stripboard/StripBoardDashboard";
import { ScheduleTopbarSlot } from "../../ScheduleTopbarSlot";

export default async function StripBoardDashboardPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  return (
    <>
      <ScheduleTopbarSlot projectName="Project Name" version="V2" />
      <main className="flex flex-col overflow-hidden" style={{ height: "calc(100vh - 60px)" }}>
        <StripBoardDashboard />
      </main>
    </>
  );
}
