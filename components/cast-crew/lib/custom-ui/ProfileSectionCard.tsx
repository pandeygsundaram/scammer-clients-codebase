import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../../ui/card";
import { Separator } from "../../ui/seperator";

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
      <CardHeader className="pb-2">
        <CardTitle>{title}</CardTitle>
        {/* {description && <CardDescription>{description}</CardDescription>} */}
      </CardHeader>

      <CardContent className="space-y-3">
        {title && <Separator />}
        {children}
      </CardContent>
    </Card>
  );
}
