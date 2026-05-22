"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Wallet } from "lucide-react";
import { useTopbarSlot } from "@/hooks/useTopbarSlot";

interface Props {
  // Project name now renders persistently in the Topbar (from the selected
  // movie). Kept for call-site compatibility.
  projectName?: string;
  /** Optional cart affordance (media pages with a cart) */
  cartCount?: number;
  onOpenCart?: () => void;
}

/**
 * Left + right Topbar content shared by all script-media pages
 * (paid-ads, social-media, print/broadcast/etc.):
 *   left  → Budget link
 *   right → optional Cart button
 *
 * The V2 badge + project name are rendered persistently by the Topbar itself.
 * Pages pass a STABLE `onOpenCart` (useCallback) to avoid re-publishing each
 * render.
 */
export function ScriptMediaTopbarSlot({
  cartCount = 0,
  onOpenCart,
}: Props) {
  const left = useMemo(() => <ScriptMediaTopbarLeft />, []);

  const right = useMemo(
    () =>
      onOpenCart ? (
        <CartButton count={cartCount} onClick={onOpenCart} />
      ) : null,
    [cartCount, onOpenCart]
  );

  useTopbarSlot({ left, right });
  return null;
}

function ScriptMediaTopbarLeft() {
  const router = useRouter();
  return (
    <button
      onClick={() => router.push("/budget")}
      className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
    >
      <div className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center">
        <Wallet className="w-3 h-3" />
      </div>
      <span className="text-sm font-medium">Budget</span>
    </button>
  );
}

function CartButton({
  count,
  onClick,
}: {
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="relative flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
    >
      <ShoppingCart className="w-4 h-4" />
      <span>Cart</span>
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
          {count}
        </span>
      )}
    </button>
  );
}
