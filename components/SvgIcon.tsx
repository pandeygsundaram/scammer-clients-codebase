// components/SvgIcon.tsx
import Image from "next/image";
import { cn } from "@/lib/utils";

interface SvgIconProps {
  src: string;
  active?: boolean;
}

export function SvgIcon({ src, active }: SvgIconProps) {
  return (
    <Image
      src={src}
      alt=""
      width={16}
      height={16}
      className={cn(
        "shrink-0 transition-opacity",
        active ? "opacity-100" : "opacity-80"
      )}
    />
  );
}
