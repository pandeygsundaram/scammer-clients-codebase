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
  ...props
}: {
  label: string;
  options: Option[];
  placeholder?: string;
  className?: string;
} & React.ComponentProps<typeof Select>) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-zinc-700">{label}</label>

      <Select {...props}>
        <SelectTrigger
          className={cn(
            "rounded-md", // ✅ default radius
            className, // ✅ allows override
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
