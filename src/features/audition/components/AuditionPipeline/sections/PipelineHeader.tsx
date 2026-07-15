import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type PipelineRole = {
  id: string;
  title: string;
};

interface PipelineHeaderProps {
  selectedRole: string;
  setSelectedRole: (role: string) => void;
  roles: PipelineRole[];
  isLoadingRoles: boolean;
}

export function PipelineHeader({
  selectedRole,
  setSelectedRole,
  roles,
  isLoadingRoles,
}: PipelineHeaderProps) {
  return (
    <div className="flex items-center justify-between bg-white py-3 px-6 rounded-[14px] shadow-sm border shrink-0">
      <div className="flex flex-col gap-1">
        <h2 className="text-[20px] font-bold leading-[24px] tracking-tight">
          Audition Pipeline
        </h2>
        <p className=" mt-1 text-[14px] font-[400] text-[#717182] leading-[16px] tracking-tight">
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
            <div className="px-3 py-1 text-sm text-muted-foreground text-center">
              Loading roles...
            </div>
          )}

          {roles.map((role) => (
            <SelectItem key={role.id} value={role.id}>
              {role.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
