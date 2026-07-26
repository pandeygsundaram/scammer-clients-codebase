import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/authConfig";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import Success from "@/components/subscription/Success";

export default async function SubscriptionSuccess() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

  return (
    <div
      className="flex min-h-screen text-gray-800"
      // style={{
      //   backgroundImage: "url('/bg.svg')",
      //   backgroundPosition: "center",
      //   backgroundSize: "cover",
      //   backgroundRepeat: "no-repeat",
      //   backgroundAttachment: "fixed",
      // }}
    >
      <Sidebar active="Pricing" />
      <div className="flex-1 flex flex-col md:ml-[216px]">
        <Topbar name={user.name!} />
        <Success />
      </div>
    </div>
  );
}
