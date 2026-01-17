import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RoleTypeSelector } from "../components/RoleTypeSelector";

export function BasicInfoStep({ form }: { form: any }) {
    const { control } = form;

    return (
        <div className="space-y-6">
            {/* Role Type */}
            <Controller
                control={control}
                name="roleType"
                render={({ field }) => (
                    <RoleTypeSelector {...field} />
                )}
            />

            {/* Role Name */}
            <Controller
                control={control}
                name="roleName"
                render={({ field }) => (
                    <Input
                        {...field}
                        placeholder="e.g. Sarah Mitchell, Lead Detective"
                    />
                )}
            />

            {/* Age Range */}
            <div className="flex gap-4">
                <Controller
                    control={control}
                    name="ageMin"
                    render={({ field }) => (
                        <Input type="number" {...field} placeholder="Min age" />
                    )}
                />
                <Controller
                    control={control}
                    name="ageMax"
                    render={({ field }) => (
                        <Input type="number" {...field} placeholder="Max age" />
                    )}
                />
            </div>

            {/* Character Description */}
            <Controller
                control={control}
                name="description"
                render={({ field }) => (
                    <Textarea
                        {...field}
                        placeholder="Detailed character breakdown..."
                        rows={5}
                    />
                )}
            />
        </div>
    );
}
