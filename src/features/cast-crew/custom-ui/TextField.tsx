import { cn } from "@/lib/utils";

export function TextField({
  label,
  required,
  className,
  ...props
}: {
  label: string;
  required?: boolean;
} & React.ComponentProps<"input">) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-zinc-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <input
        {...props}
        className={cn(
          "w-full h-10 rounded-md border mt-2 border-zinc-200 bg-zinc-50/50 px-3 shadow-sm focus:border-[#007FFF] focus:outline-none",
          className,
        )}
      />
    </div>
  );
}
