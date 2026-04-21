import { Layers } from "lucide-react";

export default function SectionHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof Layers;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div>
        <h3 className="font-semibold text-zinc-900 text-[16px]">{title}</h3>
        <p className="text-zinc-400 text-[12px]">{subtitle}</p>
      </div>
    </div>
  );
}
