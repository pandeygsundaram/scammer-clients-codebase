import { CartList } from "@/features/cart/components/CartList";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";
import ScriptTopbar from "@/components/home/script_topbar";

export default async function CartPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-zinc-50/50">
      <ScriptTopbar
        name={user?.name || "Producer"}
        user={user}
        projectName="Cart"
        mode="audition"
        hideTabs={true}
      />
      <main className="flex-1 overflow-y-auto">
        <CartList />
      </main>
    </div>
  );
}
