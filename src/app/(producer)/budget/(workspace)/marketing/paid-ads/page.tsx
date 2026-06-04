import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { WithMovieId } from "../_withMovieId";
import PaidAdsClient from "@/app/(producer)/script/[id]/paid-ads/PaidAdsClient";

export default async function Page() {
  const session = await auth();
  if (!session) redirect("/auth/login");
  const user = session.user;
  return (
    <WithMovieId
      Component={PaidAdsClient}
      userName={user?.name ?? undefined}
      userEmail={user?.email ?? undefined}
    />
  );
}
