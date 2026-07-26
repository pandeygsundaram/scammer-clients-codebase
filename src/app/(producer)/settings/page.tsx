import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/authConfig";
import ProducerSettings from "./ProducerSettings";

/** Which settings route serves a given stakeholder. `/settings` is the shared
 * entry (topbar / help links); non-producers are sent to their own settings so
 * both the content and the sidebar match their role. */
function settingsRouteFor(stakeholder: string, role: string): string | null {
  const s = stakeholder.toLowerCase();
  const r = role.toLowerCase();
  if (s === "rental" || r.includes("rental")) return "/rental/settings";
  if (s === "marketing" || r.includes("marketing") || r.includes("agency")) return "/marketing/settings";
  if (s === "cast_crew" || r.includes("cast") || r.includes("crew")) return "/cast-crew/settings";
  return null; // producer stays here
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");

  const stakeholder = (session.user as { stakeholder?: string })?.stakeholder ?? "";
  const role = (session.user as { role?: string })?.role ?? "";

  const target = settingsRouteFor(stakeholder, role);
  if (target) {
    const { tab } = await searchParams;
    redirect(tab ? `${target}?tab=${tab}` : target);
  }

  return <ProducerSettings />;
}
