"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useTopbarSlots } from "@/store/useTopbarSlots";

/**
 * Publish slot content to the shared producer Topbar.
 *
 * The Topbar shell itself is mounted by the layout (gated by pathname, see
 * `TopbarWithSlots`), so navigating between migrated routes does NOT re-mount
 * it — only the slot content swaps.
 *
 * Auto-clears on unmount so the next page starts with empty slots.
 *
 * Usage in a "use client" child of a server page:
 *   useTopbarSlot({ left: <ScriptTopbarTabs ... /> });
 */
export function useTopbarSlot(content: {
  left?: ReactNode | null;
  right?: ReactNode | null;
}) {
  const { setLeftSlot, setRightSlot } = useTopbarSlots();

  useEffect(() => {
    setLeftSlot(content.left ?? null);
    setRightSlot(content.right ?? null);
    return () => {
      setLeftSlot(null);
      setRightSlot(null);
    };
    // Pages passing JSX should memoize it (useMemo) to avoid loops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content.left, content.right]);
}
