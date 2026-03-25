import * as React from "react";
import { cn } from "./utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground selection:bg-primary selection:text-primary-foreground",

        // 👇 Global placeholder styling
        "placeholder:text-gray-500 placeholder:font-normal placeholder:opacity-80",

        "dark:bg-input/30 flex h-9 w-full min-w-0 rounded-md",
        "border-none outline-none ring-0",
        "px-3 py-1 text-base bg-gray-100 transition-colors",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-normal",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",

        // 🔥 Force-remove ALL focus styles
        "focus:outline-none focus:ring-0 focus:border-none",
        "focus-visible:outline-none focus-visible:ring-0 focus-visible:border-none",

        // Optional invalid state without ring/border
        "aria-invalid:bg-red-50 dark:aria-invalid:bg-red-900/20",

        className,
      )}
      {...props}
    />
  );
}

export { Input };
