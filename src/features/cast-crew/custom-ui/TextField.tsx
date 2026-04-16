import { cn } from "@/lib/utils";
import React from "react";

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  containerClassName?: string;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, required, error, helperText, className, containerClassName, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className={cn("space-y-1.5 w-full", containerClassName)}>
        {label && (
          <label 
            htmlFor={inputId}
            className="text-sm font-semibold text-zinc-700 block"
          >
            {label} {required && <span className="text-red-500 font-bold">*</span>}
          </label>
        )}

        <div className="relative">
          <input
            {...props}
            id={inputId}
            ref={ref}
            className={cn(
              "w-full h-11 rounded-xl border border-zinc-200 bg-zinc-50/50 px-4 shadow-sm transition-all duration-200",
              "placeholder:text-zinc-400 text-zinc-900 text-sm",
              "focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:outline-none focus:bg-white",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-zinc-100",
              error ? "border-red-500 focus:border-red-500 focus:ring-red-500/10" : "",
              className,
            )}
          />
        </div>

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
);

TextField.displayName = "TextField";
