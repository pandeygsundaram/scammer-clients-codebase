"use server";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import Pricing from "@/components/pricing/Pricing";

export default async function PricingPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div
      className="flex min-h-screen text-gray-800 relative overflow-hidden"
      style={{
        backgroundImage: "url('/bg.svg')",
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Full viewport centering container */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-6xl mx-auto">
          <Pricing />
        </div>
      </div>
    </div>
  );
}
