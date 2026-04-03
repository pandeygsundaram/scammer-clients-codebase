import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/authConfig";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import { Pricing } from "@/components/pricing/Pricing";

type PageProps = {
  params: Promise<{ type: string }>;
};

export default async function PricingPage({ params }: PageProps) {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;
  const { type } = await params;

  return (
    <div
      className="flex min-h-screen text-gray-800"
      style={{
        backgroundImage: "url('/bg.svg')",
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <Sidebar active="Pricing" />
      <div className="flex-1 flex flex-col md:ml-[216px]">
        <Topbar name={user.name!} />
        <Pricing type={type} />
      </div>
    </div>
  );
}
