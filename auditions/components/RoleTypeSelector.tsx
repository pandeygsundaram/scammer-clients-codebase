import { Button } from "@/components/ui/button";

export function RoleTypeSelector({ value, onChange }) {
    return (
        <div className="flex gap-4">
            <Button
                variant={value === "CAST" ? "default" : "outline"}
                onClick={() => onChange("CAST")}
            >
                Cast / Actor
            </Button>

            <Button
                variant={value === "CREW" ? "default" : "outline"}
                onClick={() => onChange("CREW")}
            >
                Crew / Technician
            </Button>
        </div>
    );
}
