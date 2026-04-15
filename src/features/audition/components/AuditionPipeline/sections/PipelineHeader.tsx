import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PipelineHeaderProps {
  selectedRole: string;
  setSelectedRole: (role: string) => void;
  roles: any[];
  isLoadingRoles: boolean;
}

export function PipelineHeader({
  selectedRole,
  setSelectedRole,
  roles,
  isLoadingRoles,
}: PipelineHeaderProps) {
  return (
    <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border shrink-0">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Audition Pipeline
        </h2>
        <p className="text-muted-foreground mt-1">
          Drag and drop applications to move between stages
        </p>
      </div>

      <Select value={selectedRole} onValueChange={setSelectedRole}>
        <SelectTrigger className="w-[300px] h-11 border-slate-300 bg-white shadow-sm">
          <SelectValue placeholder="Choose a role..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Roles</SelectItem>

          {isLoadingRoles && (
            <div className="px-2 py-1.5 text-sm text-muted-foreground text-center">
              Loading roles...
            </div>
          )}

          {roles?.map((role: any) => (
            <SelectItem key={role.id} value={role.id}>
              {role.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
