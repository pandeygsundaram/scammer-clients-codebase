"use client";

import { cn } from "@/lib/utils";

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  required?: boolean;
  error?: string;
}

export function TextareaField({
  label,
  required,
  error,
  className,
  ...props
}: TextareaFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-zinc-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <textarea
        {...props}
        className={cn(
          "w-full min-h-25 rounded-xl mt-2 border border-zinc-200 bg-zinc-50/50 px-3 py-2 text-sm shadow-sm outline-none transition-colors",
          "focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10",
          error && "border-red-500 focus:border-red-500 focus:ring-red-500/10",
          className,
        )}
      />

      {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
}
