import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import ShootingDaysPage from "@/components/schedule/shootingdays/ShootingDaysPage";
import { ScheduleTopbarSlot } from "../ScheduleTopbarSlot";

export default async function ShootingDaysRoute() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  return (
    <>
      <ScheduleTopbarSlot projectName="The Grand Illusion" version="V2" />
      <main className="flex flex-col overflow-hidden" style={{ height: "calc(100vh - 60px)" }}>
        <ShootingDaysPage />
      </main>
    </>
  );
}
