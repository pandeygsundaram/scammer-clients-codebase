"use client";

import type { ReactNode } from "react";
import { Pencil, Copy, LockOpen, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

type BudgetStatusOption = "planning" | "completed";

interface BudgetListActionsMenuProps {
  /** The list this menu is operating on — passed back to every callback. */
  listId: string;
  /**
   * The clickable trigger (typically a kebab icon button). The caller
   * controls the icon, size, padding and positioning — only the menu
   * content is shared.
   */
  trigger: ReactNode;
  onEditName?: (listId: string) => void;
  // onDuplicate?: (listId: string) => void;
  onUnlock?: (listId: string) => void;
  onSetStatus?: (listId: string, status: BudgetStatusOption) => void;
  onDelete?: (listId: string) => void;
}

/**
 * The three-dot action menu used in both the sidebar's Budget Lists rows
 * and the dashboard's BudgetCard kebab. Single source of truth for
 * items + ordering + styling, so adding/removing an action only happens
 * in one place.
 *
 * Every callback is optional. When not provided, the action falls back
 * to a `console.log` stub so the UX still demonstrates the click —
 * useful while the backend endpoints are still being defined.
 */
export function BudgetListActionsMenu({
  listId,
  trigger,
  onEditName,
  // onDuplicate,
  onUnlock,
  onSetStatus,
  onDelete,
}: BudgetListActionsMenuProps) {
  // Wrap each item's handler so the parent row's click (open-list) never
  // fires from inside the menu, and a missing callback logs a TODO.
  const wrap =
    (label: string, fn?: () => void) =>
    (event: React.MouseEvent | Event) => {
      event.stopPropagation();
      if (fn) {
        fn();
      } else {
        // eslint-disable-next-line no-console
        console.log(`[BudgetListActionsMenu] TODO: ${label}`, listId);
      }
    };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-48"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenuItem
          onClick={wrap("Edit Name", onEditName ? () => onEditName(listId) : undefined)}
          className="cursor-pointer"
        >
          <Pencil className="w-4 h-4 mr-2" />
          Edit Name
        </DropdownMenuItem>
        {/* <DropdownMenuItem
          onClick={wrap("Duplicate", onDuplicate ? () => onDuplicate(listId) : undefined)}
          className="cursor-pointer"
        >
          <Copy className="w-4 h-4 mr-2" />
          Duplicate
        </DropdownMenuItem> */}
        <DropdownMenuItem
          onClick={wrap("Unlock", onUnlock ? () => onUnlock(listId) : undefined)}
          className="cursor-pointer"
        >
          <LockOpen className="w-4 h-4 mr-2" />
          Unlock
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">
          Status
        </DropdownMenuLabel>
        <DropdownMenuItem
          onClick={wrap(
            "Set status: Planning",
            onSetStatus ? () => onSetStatus(listId, "planning") : undefined,
          )}
          className="cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-amber-500 mr-2 shrink-0" />
          Planning
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={wrap(
            "Set status: Finished",
            onSetStatus ? () => onSetStatus(listId, "completed") : undefined,
          )}
          className="cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 shrink-0" />
          Finished
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={wrap("Delete", onDelete ? () => onDelete(listId) : undefined)}
          className="cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
