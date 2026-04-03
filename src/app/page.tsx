import { redirect } from "next/navigation";
import AdminPage from "@/components/admin/AdminPage";
import { auth } from "@/lib/auth/authConfig";

export default async function Dashboard() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <AdminPage user={user} />
    </div>
  );
}
