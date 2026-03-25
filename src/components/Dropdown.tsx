"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { DropdownOption } from "../types/types";

type DropdownProps<T extends string> = {
    value: T;
    options: DropdownOption<T>[];
    onChange: (value: T) => void;
    placeholder?: string;
    className?: string;
};

export function Dropdown<T extends string>({
    value,
    options,
    onChange,
    placeholder = "Select",
    className = "",
}: DropdownProps<T>) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const activeLabel =
        options.find((o) => o.value === value)?.label ?? placeholder;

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
        <div ref={ref} className={`relative ${className}`}>
            {/* Trigger */}
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-sm"
            >
                {activeLabel}
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>

            {/* Menu */}
            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-md border bg-white shadow-lg">
                    {options.map((option) => {
                        const isActive = option.value === value;

                        return (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => {
                                    onChange(option.value);
                                    setOpen(false);
                                }}
                                className={`flex w-full items-center justify-between px-3 py-2 text-sm transition
                  ${isActive
                                        ? "bg-muted font-medium"
                                        : "hover:bg-muted/60"
                                    }`}
                            >
                                {option.label}
                                {isActive && <Check className="h-4 w-4" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
