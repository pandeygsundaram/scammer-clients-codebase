import { CartList } from "@/features/cart/components/CartList";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

export default async function CartPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-zinc-50/50">
      <DefaultTopbarRegistrar />
      <main className="flex-1 overflow-y-auto">
        <CartList />
      </main>
    </div>
  );
}
