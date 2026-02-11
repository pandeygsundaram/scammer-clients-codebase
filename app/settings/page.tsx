import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import SettingsForm from "@/components/settings/SettingsForm";
import { API_BASE_URL } from "@/lib/api/config";
import type { UserAccountResponse } from "@/lib/api/userAccountAPI";

export default async function SettingsPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect("/auth/login");

  // IMPORTANT: adjust this to your real token location
  const token =
    (session as any)?.accessToken ||
    (session as any)?.token ||
    (session as any)?.user?.token;

  if (!token) redirect("/auth/login");

  const res = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    // if token expired etc.
    redirect("/auth/login");
  }

  const json = (await res.json()) as UserAccountResponse;
  const account = json.data;

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar active="Settings" />

      <div className="flex-1 flex flex-col md:ml-[216px]">
        <Topbar name={user.name ?? undefined} />

        <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SettingsForm account={account} />
        </main>
      </div>
    </div>
  );
}