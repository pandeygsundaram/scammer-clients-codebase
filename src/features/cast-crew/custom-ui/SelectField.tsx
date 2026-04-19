"use client";

import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Option = {
  name: string;
  id: string;
};

interface SelectFieldProps extends React.ComponentPropsWithoutRef<typeof Select> {
  label?: string;
  required?: boolean;
  options: Option[];
  placeholder?: string;
  error?: string;
  helperText?: string;
  className?: string;
  containerClassName?: string;
}

export function SelectField({
  label,
  required,
  options = [],
  placeholder = "Select an option",
  error,
  helperText,
  className,
  containerClassName,
  disabled,
  value,
  onValueChange,
  ...props
}: SelectFieldProps) {
  return (
    <div className={cn("space-y-1.5 w-full", containerClassName)}>
      {label && (
        <label className="text-sm font-semibold text-zinc-700 block">
          {label} {required && <span className="text-red-500 font-bold">*</span>}
        </label>
      )}

      <Select value={value} onValueChange={onValueChange} disabled={disabled} {...props}>
        <SelectTrigger
          className={cn(
            "w-full h-11 rounded-xl border border-zinc-200 bg-zinc-50/50 px-4 shadow-sm transition-all duration-200",
            "text-zinc-900 text-sm",
            "focus:ring-2 focus:ring-[#007FFF]/10 focus:outline-none focus:bg-white",
            disabled && "cursor-not-allowed bg-zinc-100 opacity-50",
            error ? "border-red-500 ring-red-500/10" : "focus:border-[#007FFF]",
            className,
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent className="rounded-xl border-zinc-100 shadow-xl">
          {options?.length > 0 ? (
            options.map((opt) => (
              <SelectItem key={opt.id} value={opt.id} className="rounded-lg focus:bg-zinc-50 transition-colors">
                {opt.name}
              </SelectItem>
            ))
          ) : (
            <div className="py-6 text-center text-sm text-zinc-400">No options available</div>
          )}
        </SelectContent>
      </Select>

      {error ? (
        <p className="text-xs font-medium text-red-500 animate-in fade-in slide-in-from-top-1 duration-200">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-zinc-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
