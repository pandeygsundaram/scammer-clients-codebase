import { auth } from "@/lib/auth/authConfig";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";

export default async function CastCrew({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <WorkspaceShell
      topbarName={session?.user?.name ?? undefined}
      clipOverflowX={false}
      contentClassName="flex-1 p-6 grid grid-cols-1 gap-6"
    >
      {children}
    </WorkspaceShell>
  );
}
