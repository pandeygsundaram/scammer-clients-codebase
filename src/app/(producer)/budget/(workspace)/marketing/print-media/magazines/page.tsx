import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { WithMovieId } from "../../_withMovieId";
import MagazinePageClient from "@/app/(producer)/script/[id]/print-media/magazines/MagazinePageClient";

export default async function Page() {
  const session = await auth();
  if (!session) redirect("/auth/login");
  const user = session.user;
  return (
    <WithMovieId
      Component={MagazinePageClient}
      userName={user?.name ?? undefined}
      userEmail={user?.email ?? undefined}
    />
  );
}
