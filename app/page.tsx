import AdminPage from "@/Admin/AdminPage";
import { auth } from "@/lib/auth/authConfig";

export default async function Dashboard() {
  const session = await auth();
  const user = session!.user;

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <AdminPage user={user} />
    </div>
  );
}