"use client";

import { useEffect, useRef, useState } from "react";
import { MoreVertical } from "lucide-react";
import { ActionItem } from "../types/types";

type ActionMenuProps = {
    title?: string;
    actions: ActionItem[];
};

export function ActionMenu({ title = "Quick Actions", actions }: ActionMenuProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    /* Close on outside click */
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (!ref.current?.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
        <div ref={ref} className="relative w-full">
            {/* Trigger */}
            <button
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center justify-center rounded-xl border py-2 text-muted-foreground hover:bg-muted"
            >
                <MoreVertical className="h-4 w-4" />
            </button>

            {/* Menu */}
            {open && (
                <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border bg-white shadow-lg">
                    {/* Header */}
                    <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {title}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col">
                        {actions.map((action, idx) => (
                            <button
                                key={idx}
                                disabled={action.disabled}
                                onClick={() => {
                                    action.onClick();
                                    setOpen(false);
                                }}
                                className={`flex items-center gap-3 px-4 py-2 text-sm transition
                  ${action.destructive
                                        ? "text-red-600 hover:bg-red-50"
                                        : "hover:bg-muted"
                                    }
                  ${action.disabled ? "opacity-50 cursor-not-allowed" : ""}
                `}
                            >
                                {action.icon}
                                {action.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
