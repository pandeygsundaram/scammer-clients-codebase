import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import StripBoardWelcome from "@/components/schedule/stripboard/StripBoardWelcome";
import { ScheduleTopbarSlot } from "../ScheduleTopbarSlot";

export default async function StripBoardPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  return (
    <>
      <ScheduleTopbarSlot projectName="Project Name" version="V2" />
      <main className="flex-1 p-6">
        <StripBoardWelcome />
      </main>
    </>
  );
}
