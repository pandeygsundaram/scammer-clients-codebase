import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import {Pricing} from "@/components/pricing/Pricing";

type PageProps = {
  params: Promise<{ type: string }>;
};

export default async function PricingPage({ params }: PageProps) {
  const session = await auth();
  const user = session?.user;

  const type = (await params)?.type; // marketing | rental | camera | crew

  if (!user) {
    redirect("/auth/login");
  }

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
