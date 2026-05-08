import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Bell, Check, Plus, Search, Users, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function CrewSelection() {
  const [showSearch, setShowSearch] = useState(false);
  const [selectedCrew, setSelectedCrew] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [isNotified, setIsNotified] = useState(false);

  const handleNotify = () => {
    setIsNotified(true);
    toast.success("Team notified successfully", {
      description:
        "Crew members will receive an invitation once the booking is confirmed.",
    });
  };

  // Mock Crew Database
  const crewDatabase = [
    {
      id: 1,
      name: "Amitabh R.",
      role: "Voice Artist",
      rate: "2500/hr",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    },
    {
      id: 2,
      name: "Priya S.",
      role: "Dubbing Engineer",
      rate: "1500/hr",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    },
    {
      id: 3,
      name: "Rahul K.",
      role: "Director",
      rate: "5000/day",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    },
    {
      id: 4,
      name: "Sneha M.",
      role: "Voice Artist",
      rate: "3000/hr",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    },
    {
      id: 5,
      name: "Vikram J.",
      role: "Sound Designer",
      rate: "2000/hr",
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
    },
    {
      id: 6,
      name: "Anjali D.",
      role: "Dubbing Director",
      rate: "4000/day",
      avatar:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop",
    },
  ];

  const filteredCrew = crewDatabase.filter(
    (c) =>
      (selectedRole === "all" || c.role === selectedRole) &&
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !selectedCrew.find((sc) => sc.id === c.id),
  );

  const addCrew = (crew: any) => {
    setSelectedCrew([...selectedCrew, crew]);
    setShowSearch(false);
    setSearchQuery("");
  };

  const removeCrew = (id: number) => {
    setSelectedCrew(selectedCrew.filter((c) => c.id !== id));
  };

  return (
    <div className="mb-6 relative">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <div className="bg-zinc-100 p-1.5 rounded-md">
            <Users className="h-4 w-4 text-zinc-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-900 leading-none font-['Inter']">
              Add Cast & Crew
            </h3>
            <p className="text-zinc-500 mt-0.5 text-[12px] font-['Inter']">
              Manage session team
            </p>
          </div>
        </div>

        {selectedCrew.length > 0 && (
          <Button
            onClick={() => setShowSearch(true)}
            className="h-8 text-[12px] gap-1 bg-[#4880FF] hover:bg-[#4880FF]/90 text-white px-2 rounded-lg font-semibold font-['Inter'] shadow-sm shadow-blue-100 transition-all"
          >
            <Plus className="h-3.5 w-3.5" /> Add Member
          </Button>
        )}
      </div>

      {/* Empty State / Add Button */}
      {selectedCrew.length === 0 && (
        <button
          onClick={() => setShowSearch(true)}
          className="w-full flex items-center justify-center gap-1.5 p-2.5 border border-dashed border-zinc-300 rounded-xl bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-400 transition-all group"
        >
          <div className="h-6 w-6 rounded-full bg-white border border-zinc-200 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
            <Plus className="h-3 w-3 text-zinc-600" />
          </div>
          <span className="font-semibold text-zinc-600 text-[12px] font-[Inter]">
            Add Team Members
          </span>
        </button>
      )}

      {/* Selected List */}
      {selectedCrew.length > 0 && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {selectedCrew.map((crew) => (
              <div
                key={crew.id}
                className="group relative flex items-center justify-between p-1.5 rounded-xl bg-white border border-zinc-200 shadow-sm hover:border-blue-100 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className="relative flex-shrink-0">
                    <div className="h-8 w-8 rounded-full overflow-hidden bg-zinc-100 ring-2 ring-white shadow-sm">
                      <img
                        src={crew.avatar}
                        alt={crew.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-zinc-900 leading-tight truncate">
                      {crew.name}
                    </p>
                    <p className="text-[11px] text-zinc-600 font-medium truncate">
                      {crew.role}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                  onClick={() => removeCrew(crew.id)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <Button
            onClick={handleNotify}
            disabled={isNotified}
            className={cn(
              "w-full h-10 text-xs font-semibold gap-2 transition-all rounded-xl shadow-sm",
              isNotified
                ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                : "bg-zinc-900 hover:bg-zinc-800 text-white hover:shadow-md hover:-translate-y-0.5",
            )}
          >
            {isNotified ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Team Notified Successfully</span>
              </>
            ) : (
              <>
                <Bell className="h-3.5 w-3.5" />
                <span>Notify Team & Send Invites</span>
              </>
            )}
          </Button>
        </div>
      )}

      {/* Search Popover Overlay */}
      {showSearch && (
        <div className="absolute inset-x-0 top-0 z-50 bg-white p-3 rounded-xl shadow-xl border border-zinc-200 animate-in fade-in zoom-in-95 duration-200 h-[340px] flex flex-col">
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <h3 className="font-bold text-sm text-zinc-900 leading-none">
                Add Crew Member
              </h3>
              <p className="mt-0.5 text-[10px] text-[#1a1a1c]">
                Search by name or role
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSearch(false)}
              className="h-7 w-7 rounded-full hover:bg-zinc-100"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
            <Input
              autoFocus
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 bg-zinc-50 border-zinc-200 focus:bg-white transition-colors h-8 text-[13px]"
            />
          </div>

          <div className="relative -mx-1 px-1 mb-2.5">
            <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-hide custom-scrollbar">
              <Badge
                variant={selectedRole === "all" ? "default" : "outline"}
                className="cursor-pointer whitespace-nowrap px-2.5 py-1 text-[11px] font-medium rounded-lg hover:bg-zinc-100 transition-colors shrink-0"
                onClick={() => setSelectedRole("all")}
              >
                All
              </Badge>
              {[
                "Voice Artist",
                "Dubbing Engineer",
                "Director",
                "Asst Director",
                "Actor Actress",
                "Sound Engg.",
                "Assoc Director",
              ].map((role) => (
                <Badge
                  key={role}
                  variant={selectedRole === role ? "default" : "outline"}
                  className={cn(
                    "cursor-pointer whitespace-nowrap px-2.5 py-1 text-[11px] font-medium rounded-lg transition-colors shrink-0",
                    selectedRole === role
                      ? "bg-zinc-900 text-white"
                      : "hover:bg-zinc-100 text-zinc-600 border-zinc-200",
                  )}
                  onClick={() => setSelectedRole(role)}
                >
                  {role}
                </Badge>
              ))}
            </div>
            <div className="absolute right-0 top-0 bottom-1.5 w-8 bg-linear-to-l from-white to-transparent pointer-events-none z-10" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
            {filteredCrew.length > 0 ? (
              filteredCrew.map((crew) => (
                <div
                  key={crew.id}
                  onClick={() => addCrew(crew)}
                  className="group flex items-center justify-between p-1.5 rounded-lg bg-white border border-zinc-100 hover:border-blue-200 hover:bg-blue-50/30 cursor-pointer transition-all shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-full overflow-hidden bg-zinc-50 ring-1 ring-zinc-100 group-hover:ring-blue-100 flex-shrink-0">
                      <img
                        src={crew.avatar}
                        alt={crew.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-zinc-900 group-hover:text-blue-700 leading-tight truncate">
                        {crew.name}
                      </p>
                      <p className="text-[11px] text-zinc-600 font-medium group-hover:text-blue-600 truncate">
                        {crew.role}
                      </p>
                    </div>
                  </div>
                  <div className="h-6 w-6 rounded-full bg-white border border-zinc-200 flex items-center justify-center shadow-sm group-hover:border-blue-300 group-hover:text-blue-600 transition-colors flex-shrink-0">
                    <Plus className="h-3 w-3" />
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <div className="h-8 w-8 bg-zinc-50 rounded-full flex items-center justify-center mb-1.5">
                  <Search className="h-4 w-4 text-zinc-300" />
                </div>
                <p className="font-medium text-zinc-900 text-[14px]">
                  No members found
                </p>
                <p className="text-zinc-500 text-[10px]">
                  Try adjusting your search
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
