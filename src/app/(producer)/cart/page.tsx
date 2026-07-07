import { CartList } from "@/features/cart/components/CartList";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

export default async function CartPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <>
      {/* Same shared Topbar chrome as every project page (persistent project
          name + right-side controls). No extra full-height wrapper - the
          producer layout already provides the flex column below the Topbar. */}
      <DefaultTopbarRegistrar />
      <main className="flex-1 overflow-y-auto min-h-0 bg-zinc-50/50">
        <CartList />
      </main>
    </>
  );
}
