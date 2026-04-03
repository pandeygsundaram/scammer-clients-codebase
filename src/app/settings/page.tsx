import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/authConfig";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import SettingsForm from "@/components/settings/SettingsForm";
import type { UserAccountResponse } from "@/lib/api/userAccountAPI";
import serverApiClient from "@/lib/server-api-client";

export default async function SettingsPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

  try {
    const json = await serverApiClient.get("/accounts/user-account/") as UserAccountResponse;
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
  } catch (error) {
    console.error("Failed to fetch account info:", error);
    // You might want to show an error state or redirect
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Error loading settings. Please try again later.</p>
      </div>
    );
  }
}
