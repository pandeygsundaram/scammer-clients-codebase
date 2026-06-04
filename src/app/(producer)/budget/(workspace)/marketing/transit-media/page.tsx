import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { WithMovieId } from "../_withMovieId";
import TransitMediaPageClient from "@/app/(producer)/script/[id]/transit-media/TransitMediaPageClient";

export default async function Page() {
  const session = await auth();
  if (!session) redirect("/auth/login");
  const user = session.user;
  return (
    <WithMovieId
      Component={TransitMediaPageClient}
      userName={user?.name ?? undefined}
      userEmail={user?.email ?? undefined}
    />
  );
}
