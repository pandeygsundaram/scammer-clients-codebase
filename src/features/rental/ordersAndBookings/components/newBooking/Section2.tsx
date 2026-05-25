import { cn } from "@/lib/utils";
import {
  Building2,
  CircleCheck,
  Mail,
  Phone,
  Plus,
  Search,
  User,
  X,
} from "lucide-react";
import { existingClients } from "../../config";
import { Input } from "@/components/ui/input";
import { Dispatch, SetStateAction, useMemo } from "react";
import { Label } from "@/components/ui/label";

type Section2Props = {
  setClientMode: (mode: "existing" | "new") => void;
  clientMode: "existing" | "new";
  selectedClientIdx: number | null;
  clientSearch: string;
  setSelectedClientIdx: (idx: number | null) => void;
  setClientSearch: (search: string) => void;
  newClient: {
    name: string;
    email: string;
    phone: string;
    company: string;
  };
  setNewClient: Dispatch<
    SetStateAction<{
      name: string;
      email: string;
      phone: string;
      company: string;
    }>
  >;
};

export const Section2 = ({
  setClientMode,
  clientMode,
  selectedClientIdx,
  clientSearch,
  setSelectedClientIdx,
  setClientSearch,
  newClient,
  setNewClient,
}: Section2Props) => {
  const filteredClients = useMemo(() => {
    if (!clientSearch) return existingClients;
    const q = clientSearch.toLowerCase();
    return existingClients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q),
    );
  }, [clientSearch]);

  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <div className="text-zinc-900 text-[14px]" style={{ fontWeight: 700 }}>
          2.
        </div>
        <span
          className="text-[14px] text-zinc-800 uppercase tracking-wider"
          style={{ fontWeight: 600 }}
        >
          Client
        </span>
      </div>

      {/* Toggle */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setClientMode("existing")}
          className={cn(
            "rounded-lg border px-3 py-2 text-[12px] transition-all",
            clientMode === "existing"
              ? "border-[#007FFF] bg-[#007FFF]/[0.06] text-[#007FFF] ring-1 ring-[#007FFF]/20"
              : "border-zinc-200 text-zinc-500 hover:border-zinc-300",
          )}
          style={{ fontWeight: 500 }}
        >
          <User className="h-3 w-3 inline mr-1 -mt-0.5" />
          Existing Client
        </button>
        <button
          onClick={() => setClientMode("new")}
          className={cn(
            "rounded-lg border px-3 py-2 text-[12px] transition-all",
            clientMode === "new"
              ? "border-[#007FFF] bg-[#007FFF]/[0.06] text-[#007FFF] ring-1 ring-[#007FFF]/20"
              : "border-zinc-200 text-zinc-500 hover:border-zinc-300",
          )}
          style={{ fontWeight: 500 }}
        >
          <Plus className="h-3 w-3 inline mr-1 -mt-0.5" />
          New Client
        </button>
      </div>

      {clientMode === "existing" ? (
        <>
          {/* Selected client preview chip */}
          {selectedClientIdx !== null &&
            (() => {
              const sc = existingClients[selectedClientIdx];
              const logoColors = [
                {
                  bg: "bg-violet-100",
                  text: "text-violet-700",
                  ring: "ring-violet-200",
                },
                {
                  bg: "bg-blue-100",
                  text: "text-blue-700",
                  ring: "ring-blue-200",
                },
                {
                  bg: "bg-emerald-100",
                  text: "text-emerald-700",
                  ring: "ring-emerald-200",
                },
                {
                  bg: "bg-rose-100",
                  text: "text-rose-700",
                  ring: "ring-rose-200",
                },
                {
                  bg: "bg-amber-100",
                  text: "text-amber-700",
                  ring: "ring-amber-200",
                },
                {
                  bg: "bg-sky-100",
                  text: "text-sky-700",
                  ring: "ring-sky-200",
                },
                {
                  bg: "bg-pink-100",
                  text: "text-pink-700",
                  ring: "ring-pink-200",
                },
                {
                  bg: "bg-teal-100",
                  text: "text-teal-700",
                  ring: "ring-teal-200",
                },
              ];
              const col = logoColors[selectedClientIdx % logoColors.length];
              const initials = sc.company
                .split(" ")
                .filter((w: string) => w.length > 0)
                .slice(0, 2)
                .map((w: string) => w[0].toUpperCase())
                .join("");
              return (
                <div className="flex items-center gap-2.5 p-2.5 mb-2 rounded-xl border border-[#007FFF]/30 bg-blue-50/60">
                  <div
                    className={cn(
                      "h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ring-1",
                      col.bg,
                      col.text,
                      col.ring,
                    )}
                    style={{
                      fontWeight: 700,
                      fontSize: "11px",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-[12px] text-zinc-900 truncate leading-tight"
                      style={{ fontWeight: 700 }}
                    >
                      {sc.company}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                      <p className="text-[10px] text-zinc-500 truncate leading-tight shrink-0 max-w-[50%]">
                        {sc.name}
                      </p>
                      <span className="text-[9px] text-zinc-300 shrink-0">
                        •
                      </span>
                      <Phone className="h-2.5 w-2.5 text-zinc-400 shrink-0" />
                      <p className="text-[10px] text-zinc-400 truncate leading-tight">
                        {sc.phone}
                      </p>
                    </div>
                  </div>
                  <CircleCheck className="h-4 w-4 text-[#007FFF] shrink-0" />
                  <button
                    onClick={() => setSelectedClientIdx(null)}
                    className="h-5 w-5 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-200 transition-all shrink-0"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })()}
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <Input
              placeholder="Search clients..."
              className="h-9 pl-8 text-[14px] rounded-lg border-zinc-200"
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[150px] overflow-y-auto space-y-0.5 border border-zinc-200 rounded-xl p-1.5">
            {filteredClients.map((c) => {
              const origIdx = existingClients.indexOf(c);
              const isSelected = selectedClientIdx === origIdx;
              return (
                <button
                  key={origIdx}
                  onClick={() => setSelectedClientIdx(origIdx)}
                  className={cn(
                    "w-full flex items-center gap-2.5 p-2.5 rounded-lg transition-all text-left",
                    isSelected ? "bg-blue-50/80" : "hover:bg-zinc-50",
                  )}
                >
                  {/* Company logo tile */}
                  {(() => {
                    const logoColors = [
                      {
                        bg: "bg-violet-100",
                        text: "text-violet-700",
                        ring: "ring-violet-200",
                      },
                      {
                        bg: "bg-blue-100",
                        text: "text-blue-700",
                        ring: "ring-blue-200",
                      },
                      {
                        bg: "bg-emerald-100",
                        text: "text-emerald-700",
                        ring: "ring-emerald-200",
                      },
                      {
                        bg: "bg-rose-100",
                        text: "text-rose-700",
                        ring: "ring-rose-200",
                      },
                      {
                        bg: "bg-amber-100",
                        text: "text-amber-700",
                        ring: "ring-amber-200",
                      },
                      {
                        bg: "bg-sky-100",
                        text: "text-sky-700",
                        ring: "ring-sky-200",
                      },
                      {
                        bg: "bg-pink-100",
                        text: "text-pink-700",
                        ring: "ring-pink-200",
                      },
                      {
                        bg: "bg-teal-100",
                        text: "text-teal-700",
                        ring: "ring-teal-200",
                      },
                    ];
                    const col = isSelected
                      ? {
                          bg: "bg-[#007FFF]",
                          text: "text-white",
                          ring: "ring-blue-300",
                        }
                      : logoColors[origIdx % logoColors.length];
                    const companyInitials = c.company
                      .split(" ")
                      .filter((w: string) => w.length > 0)
                      .slice(0, 2)
                      .map((w: string) => w[0].toUpperCase())
                      .join("");
                    return (
                      <div
                        className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ring-1",
                          col.bg,
                          col.text,
                          col.ring,
                        )}
                        style={{
                          fontWeight: 700,
                          fontSize: "11px",
                          letterSpacing: "0.04em",
                        }}
                      >
                        {companyInitials}
                      </div>
                    );
                  })()}
                  {/* Text content */}
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-[12px] text-zinc-900 truncate leading-tight"
                      style={{ fontWeight: 700 }}
                    >
                      {c.company}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                      <p className="text-[10px] text-zinc-500 truncate leading-tight shrink-0 max-w-[50%]">
                        {c.name}
                      </p>
                      <span className="text-[9px] text-zinc-300 shrink-0">
                        •
                      </span>
                      <Phone className="h-2.5 w-2.5 text-zinc-400 shrink-0" />
                      <p className="text-[10px] text-zinc-400 truncate leading-tight">
                        {c.phone}
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <CircleCheck className="h-3.5 w-3.5 text-[#007FFF] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Full Name *</Label>
            <div className="relative">
              <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
              <Input
                placeholder="e.g. Rahul Verma"
                className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                value={newClient.name}
                onChange={(e) =>
                  setNewClient((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Company</Label>
            <div className="relative">
              <Building2 className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
              <Input
                placeholder="e.g. Sonic Sphere"
                className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                value={newClient.company}
                onChange={(e) =>
                  setNewClient((p) => ({
                    ...p,
                    company: e.target.value,
                  }))
                }
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Phone *</Label>
            <div className="relative">
              <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
              <Input
                placeholder="+91 98765 43210"
                className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                value={newClient.phone}
                onChange={(e) =>
                  setNewClient((p) => ({ ...p, phone: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Email</Label>
            <div className="relative">
              <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
              <Input
                placeholder="email@company.com"
                className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                value={newClient.email}
                onChange={(e) =>
                  setNewClient((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
