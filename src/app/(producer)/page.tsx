import { redirect } from "next/navigation";
import AdminPage from "@/components/admin/AdminPage";
import { auth } from "@/lib/auth/authConfig";

export default async function Dashboard() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  return <AdminPage user={session.user} />;
}
