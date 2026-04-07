import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

interface AuthButtonProps extends React.ComponentProps<typeof Button> {
  loading?: boolean;
  loadingText?: string;
}

export const AuthButton = React.forwardRef<HTMLButtonElement, AuthButtonProps>(
  ({ className, loading, loadingText, children, disabled, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        disabled={loading || disabled}
        className={cn(
          "w-full h-12 bg-blue-600 text-white hover:bg-blue-700 text-sm shadow-lg shadow-blue-600/20 transition-all hover:shadow-blue-600/30 hover:-translate-y-px rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0",
          className
        )}
        {...props}
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <span className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
            {loadingText || "Processing..."}
          </div>
        ) : (
          <span className="flex items-center justify-center gap-2">
            {children}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </span>
        )}
      </Button>
    );
  }
);

AuthButton.displayName = "AuthButton";
