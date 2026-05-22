"use client";

import { CheckCircle2, Plus, Search, User, X } from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import { useMemo } from "react";
import { clients } from "../config";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Section1Props = {
  clientSearch: string;
  setClientSearch: (clientSearch: string) => void;
  setUseCustomClient: (useCustomClient: boolean) => void;
  useCustomClient: boolean;
  setSelectedClient: (client: (typeof clients)[0] | null) => void;
  selectedClient: (typeof clients)[0] | null;
  setClientDropdownOpen: (open: boolean) => void;
  clientDropdownOpen: boolean;
  customClient: {
    name: string;
    company: string;
    email: string;
    phone: string;
    gstin: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
  };
  setCustomClient: React.Dispatch<
    React.SetStateAction<{
      name: string;
      company: string;
      email: string;
      phone: string;
      gstin: string;
      street: string;
      city: string;
      state: string;
      pinCode: string;
    }>
  >;
};

export const Section1 = ({
  clientSearch,
  setClientSearch,
  useCustomClient,
  setUseCustomClient,
  setSelectedClient,
  selectedClient,
  setClientDropdownOpen,
  clientDropdownOpen,
  customClient,
  setCustomClient,
}: Section1Props) => {
  const filteredClients = useMemo(() => {
    if (!clientSearch) return clients;
    const q = clientSearch.toLowerCase();
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q),
    );
  }, [clientSearch]);

  return (
    <section>
      <SectionLabel icon={User} label="Client" number={1} />

      {/* Toggle: existing vs new */}
      <div className="flex items-center gap-2 mb-3">
        <button
          type="button"
          onClick={() => {
            setUseCustomClient(false);
          }}
          className={cn(
            "rounded-lg border px-3 py-2 text-[12px] transition-all",
            !useCustomClient
              ? "border-[#007FFF] bg-[#007FFF]/[0.06] text-[#007FFF] ring-1 ring-[#007FFF]/20"
              : "border-zinc-200 text-zinc-500 hover:border-zinc-300",
          )}
          style={{ fontWeight: 500 }}
        >
          <User className="h-3 w-3 inline mr-1 -mt-0.5" />
          Existing client
        </button>
        <button
          type="button"
          onClick={() => {
            setUseCustomClient(true);
            setSelectedClient(null);
          }}
          className={cn(
            "rounded-lg border px-3 py-2 text-[12px] transition-all",
            useCustomClient
              ? "border-[#007FFF] bg-[#007FFF]/[0.06] text-[#007FFF] ring-1 ring-[#007FFF]/20"
              : "border-zinc-200 text-zinc-500 hover:border-zinc-300",
          )}
          style={{ fontWeight: 500 }}
        >
          <Plus className="h-3 w-3 inline mr-1 -mt-0.5" />
          New client
        </button>
      </div>

      {!useCustomClient ? (
        <div className="relative space-y-2">
          {/* Always-visible search bar */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search clients..."
              value={clientSearch}
              onChange={(e) => {
                setClientSearch(e.target.value);
                setClientDropdownOpen(true);
              }}
              onFocus={() => setClientDropdownOpen(true)}
              className="w-full h-9 pl-8 pr-3 text-[13px] rounded-lg border border-zinc-200 outline-none focus:border-[#007FFF]/40 focus:ring-1 focus:ring-[#007FFF]/20 transition-colors"
            />
          </div>

          {/* Dropdown list */}
          {clientDropdownOpen && (
            <div className="absolute left-0 right-0 top-[40px] z-50 bg-white rounded-lg border border-zinc-200 shadow-lg overflow-hidden">
              <div className="max-h-[180px] overflow-y-auto p-1">
                {filteredClients.map((client) => {
                  const isSelected = selectedClient?.email === client.email;
                  return (
                    <button
                      key={client.email}
                      type="button"
                      onClick={() => {
                        setSelectedClient(client);
                        setClientDropdownOpen(false);
                        setClientSearch("");
                      }}
                      className={cn(
                        "w-full text-left rounded-md px-2.5 py-2 flex items-center gap-2.5 transition-colors",
                        isSelected ? "bg-[#007FFF]/[0.08]" : "hover:bg-zinc-50",
                      )}
                    >
                      <div
                        className={cn(
                          "h-6 w-6 rounded-md flex items-center justify-center text-[9px] shrink-0",
                          isSelected
                            ? "bg-[#007FFF] text-white"
                            : "bg-zinc-100 text-zinc-500",
                        )}
                        style={{ fontWeight: 600 }}
                      >
                        {client.company
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-[12px] text-zinc-900 truncate"
                          style={{ fontWeight: 500 }}
                        >
                          {client.company}
                        </p>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {client.name}
                        </p>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#007FFF] shrink-0" />
                      )}
                    </button>
                  );
                })}
                {filteredClients.length === 0 && (
                  <p className="text-center text-[12px] text-zinc-400 py-4">
                    No clients found
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Selected client card — always visible below search when chosen */}
          {selectedClient && (
            <div className="rounded-xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center gap-2.5 px-3.5 py-2.5">
                <div
                  className="h-7 w-7 rounded-lg bg-[#007FFF] text-white flex items-center justify-center text-[8px] shrink-0"
                  style={{ fontWeight: 600 }}
                >
                  Logo
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-[13px] text-zinc-900 truncate"
                    style={{ fontWeight: 600 }}
                  >
                    {selectedClient.company}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    {selectedClient.name}
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => setSelectedClient(null)}
                  className="h-6 w-6 rounded-md flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="border-t border-zinc-100 px-3.5 py-2.5 space-y-2">
                <div className="grid grid-cols-3 gap-x-4 gap-y-1.5">
                  <div>
                    <p
                      className="text-zinc-400 uppercase tracking-wider text-[11px]"
                      style={{ fontWeight: 600 }}
                    >
                      Email
                    </p>
                    <p className="text-zinc-700 truncate text-[13px]">
                      {selectedClient.email}
                    </p>
                  </div>
                  <div>
                    <p
                      className="text-[10px] text-zinc-400 uppercase tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      Phone
                    </p>
                    <p className="text-[12px] text-zinc-700">
                      {selectedClient.phone}
                    </p>
                  </div>
                  <div>
                    <p
                      className="text-[10px] text-zinc-400 uppercase tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      GSTIN
                    </p>
                    <p className="text-[12px] text-zinc-700 font-mono">
                      {selectedClient.gstin || (
                        <span className="text-zinc-400 italic">N/A</span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="border-t border-zinc-100 pt-2">
                  <p
                    className="text-[10px] text-zinc-400 uppercase tracking-wider mb-1"
                    style={{ fontWeight: 600 }}
                  >
                    Billing Address
                  </p>
                  <p className="text-[12px] text-zinc-700">
                    {selectedClient.street ? (
                      <>
                        {selectedClient.street}
                        {selectedClient.city && <>, {selectedClient.city}</>}
                        {selectedClient.state && <>, {selectedClient.state}</>}
                        {selectedClient.pinCode && (
                          <> — {selectedClient.pinCode}</>
                        )}
                      </>
                    ) : (
                      <span className="text-zinc-400 italic">
                        No address on file
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Full Name *</Label>
            <Input
              placeholder="e.g., Raj Kapoor"
              value={customClient.name}
              onChange={(e) =>
                setCustomClient((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              className="h-8 rounded-lg text-[13px] border-zinc-200"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Company</Label>
            <Input
              placeholder="e.g., Silver Screen Studios"
              value={customClient.company}
              onChange={(e) =>
                setCustomClient((prev) => ({
                  ...prev,
                  company: e.target.value,
                }))
              }
              className="h-8 rounded-lg text-[13px] border-zinc-200"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Email *</Label>
            <Input
              type="email"
              placeholder="raj@silverscreen.in"
              value={customClient.email}
              onChange={(e) =>
                setCustomClient((prev) => ({
                  ...prev,
                  email: e.target.value,
                }))
              }
              className="h-8 rounded-lg text-[13px] border-zinc-200"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Phone</Label>
            <Input
              placeholder="+91 98765 43210"
              value={customClient.phone}
              onChange={(e) =>
                setCustomClient((prev) => ({
                  ...prev,
                  phone: e.target.value,
                }))
              }
              className="h-8 rounded-lg text-[13px] border-zinc-200"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">GSTIN</Label>
            <Input
              placeholder="e.g., 27AABCS1429B1ZS"
              value={customClient.gstin}
              onChange={(e) =>
                setCustomClient((prev) => ({
                  ...prev,
                  gstin: e.target.value,
                }))
              }
              className="h-8 rounded-lg text-[13px] border-zinc-200"
            />
          </div>

          {/* Address fields */}
          <div className="col-span-2 pt-1">
            <p
              className="text-[10px] text-zinc-400 uppercase tracking-wider mb-2"
              style={{ fontWeight: 600 }}
            >
              Billing Address
            </p>
            <div className="space-y-2.5">
              <div className="space-y-1">
                <Label className="text-[11px] text-zinc-400">
                  Street Address
                </Label>
                <Input
                  placeholder="e.g., 42, Film City Road, Goregaon East"
                  value={customClient.street}
                  onChange={(e) =>
                    setCustomClient((prev) => ({
                      ...prev,
                      street: e.target.value,
                    }))
                  }
                  className="h-8 rounded-lg text-[13px] border-zinc-200"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-[11px] text-zinc-400">State</Label>
                  <Input
                    placeholder="e.g., Maharashtra"
                    value={customClient.state}
                    onChange={(e) =>
                      setCustomClient((prev) => ({
                        ...prev,
                        state: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg text-[13px] border-zinc-200"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-zinc-400">City</Label>
                  <Input
                    placeholder="e.g., Mumbai"
                    value={customClient.city}
                    onChange={(e) =>
                      setCustomClient((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg text-[13px] border-zinc-200"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-zinc-400">PIN Code</Label>
                  <Input
                    placeholder="e.g., 400065"
                    value={customClient.pinCode}
                    onChange={(e) =>
                      setCustomClient((prev) => ({
                        ...prev,
                        pinCode: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg text-[13px] border-zinc-200"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
