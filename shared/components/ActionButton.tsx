"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ActionButtonVariant = "ghost-soft" | "primary";

interface ActionButtonProps extends React.ComponentProps<typeof Button> {
  label: string;
  icon?: React.ReactNode;
  variantType?: ActionButtonVariant;
}

export function ActionButton({
  label,
  icon,
  variantType = "ghost-soft",
  className,
  ...props
}: ActionButtonProps) {
  return (
    <Button
      {...props}
      className={cn(baseStyles, variantStyles[variantType], className)}
    >
      {icon && <span className="mr-2 flex items-center">{icon}</span>}
      {label}
    </Button>
  );
}

const baseStyles =
  "h-11 rounded-md font-medium text-sm transition-all duration-200 hover:-translate-y-0.5";

const variantStyles: Record<ActionButtonVariant, string> = {
  "ghost-soft":
    "border border-zinc-200/50 bg-zinc-50/50 text-zinc-600 hover:bg-zinc-100 hover:border-zinc-300 hover:shadow-sm",

  primary:
    "bg-gradient-to-r from-blue-500/90 to-blue-600/90 text-white shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 hover:from-blue-600 hover:to-blue-700 active:scale-[0.98] backdrop-blur-sm border border-blue-500/20",
};
