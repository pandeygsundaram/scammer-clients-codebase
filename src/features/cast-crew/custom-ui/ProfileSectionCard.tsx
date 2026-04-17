import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export function ProfileSectionCard({
  title,
  icon: Icon,
  className,
  children,
}: {
  title: string;
  icon?: React.ElementType;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className={cn("shadow-sm border-zinc-200 rounded-2xl overflow-hidden", className)}>
      <CardHeader className="pb-6 flex flex-row items-center gap-2">
        {Icon && <Icon className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />}
        <CardTitle className="text-xl font-bold text-zinc-900">{title}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 pt-0">
        <Separator className="bg-zinc-100" />
        <div className="pt-2">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}
