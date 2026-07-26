import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/authConfig";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import { Pricing } from "@/components/pricing/Pricing";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";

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
    <SidebarLayoutWrapper
      className="text-gray-800"
      // style={{
      //   backgroundImage: "url('/bg.svg')",
      //   backgroundPosition: "center",
      //   backgroundSize: "cover",
      //   backgroundRepeat: "no-repeat",
      //   backgroundAttachment: "fixed",
      // }}
    >
      <Sidebar active="Pricing" />
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        <Topbar name={user.name!} />
        <Pricing type={type} />
      </div>
    </SidebarLayoutWrapper>
  );
}
