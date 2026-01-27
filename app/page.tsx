// app/page.tsx - ALTERNATIVE (Use this as main dashboard)

import AdminPage from "@/Admin/AdminPage";
import CastCrew from "@/features/castCrew/CastCrew";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }
  //  else if (user.role === "ADMIN") {
  // redirect("/cast&crew");
  // }

  // ✅ This is now your main authenticated landing page
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <AdminPage user={user} />
    </div>
  );
}
