import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { WithMovieId } from "../_withMovieId";
import SocialMediaPageClient from "@/app/(producer)/script/[id]/social-media/SocialMediaPageClient";

export default async function Page() {
  const session = await auth();
  if (!session) redirect("/auth/login");
  const user = session.user;
  return (
    <WithMovieId
      Component={SocialMediaPageClient}
      userName={user?.name ?? undefined}
      userEmail={user?.email ?? undefined}
    />
  );
}
