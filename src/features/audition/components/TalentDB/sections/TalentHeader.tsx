import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";

interface TalentHeaderProps {
  onAddTalent: () => void;
}

export function TalentHeader({ onAddTalent }: TalentHeaderProps) {
  return (
    <div className="flex items-center justify-between border border-zinc-200 shadow-sm rounded-xl p-4 bg-linear-to-br from-white to-zinc-50/30">
      <div>
        <h2 className="text-2xl font-semibold text-zinc-900">
          Talent Database
        </h2>
        <p className="text-sm text-zinc-500 mt-0.5">
          Browse and manage all cast and crew profiles
        </p>
      </div>
      <div className="flex gap-2">
        <Button
          onClick={onAddTalent}
          className="h-11 px-5 bg-[#007FFF] hover:bg-[#0066CC]"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add New Talent
        </Button>
      </div>
    </div>
  );
}
