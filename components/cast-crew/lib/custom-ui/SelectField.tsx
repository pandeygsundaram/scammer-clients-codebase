"use client";

import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../ui/select";
import { cn } from "@/lib/utils";

type Option = {
  name: string;
  id: string;
};

export function SelectField({
  label,
  options,
  placeholder = "Select an option",
  className,
  disabled,
  ...props
}: {
  label: string;
  options: Option[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
} & React.ComponentProps<typeof Select>) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-zinc-700">{label}</label>

      <Select {...props} disabled={disabled}>
        <SelectTrigger
          className={cn(
            "rounded-md bg-zinc-50/50 h-10 border mt-2 border-zinc-200 shadow-sm focus:border-[#007FFF] focus:outline-none",
            disabled && "cursor-not-allowed bg-zinc-100",
            className,
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.id} value={opt.id}>
              {opt.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
