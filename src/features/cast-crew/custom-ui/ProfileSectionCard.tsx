import { User } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function ProfileSectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="shadow-sm border-zinc-200 rounded-xl">
      <CardHeader className="pb-6 flex flex-row items-center">
        <User className="mr-2 p-1 text-blue-500" />
        <CardTitle className="text-xl">{title}</CardTitle>
        {/* {description && <CardDescription>{description}</CardDescription>} */}
        {/* <Separator /> */}
      </CardHeader>

      <CardContent className="space-y-3">
        {title && <Separator />}
        {children}
      </CardContent>
    </Card>
  );
}
