"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDisputeTypes, useRaiseDispute } from "../api/hooks";

export function RaiseDisputeForm({
  invoiceId,
  invoiceNo,
  onDone,
}: {
  invoiceId: string;
  invoiceNo: string;
  onDone?: () => void;
}) {
  const { data: types = [], isLoading } = useDisputeTypes();
  const raise = useRaiseDispute();
  const [disputeType, setDisputeType] = useState("");
  const [description, setDescription] = useState("");

  const submit = () => {
    if (!disputeType) {
      toast.error("Select a dispute type");
      return;
    }
    if (!description.trim()) {
      toast.error("Add a short description");
      return;
    }
    raise.mutate(
      {
        invoice: invoiceId,
        dispute_type: disputeType,
        description: description.trim(),
      },
      {
        onSuccess: () => {
          setDisputeType("");
          setDescription("");
          onDone?.();
        },
      },
    );
  };

  return (
    <div className="space-y-4">
      <p className="text-[12px] text-zinc-500">
        Raise a dispute for{" "}
        <span className="font-mono text-zinc-800">{invoiceNo}</span>. Our team
        will review it and get back to you.
      </p>

      <div className="space-y-1.5">
        <label
          className="text-[11px] uppercase tracking-wider text-zinc-500"
          style={{ fontWeight: 600 }}
        >
          Dispute Type
        </label>
        <Select value={disputeType} onValueChange={setDisputeType}>
          <SelectTrigger className="h-9 rounded-lg text-[12px] border-zinc-200">
            <SelectValue placeholder={isLoading ? "Loading…" : "Select a reason"} />
          </SelectTrigger>
          <SelectContent className="rounded-xl z-[300]">
            {types.map((t) => (
              <SelectItem key={t.id} value={t.id} className="text-[12px]">
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label
          className="text-[11px] uppercase tracking-wider text-zinc-500"
          style={{ fontWeight: 600 }}
        >
          Description
        </label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the issue with this invoice…"
          className="min-h-28 rounded-lg text-[12px] border-zinc-200"
        />
      </div>

      <div className="flex justify-end">
        <Button
          onClick={submit}
          disabled={raise.isPending}
          className="h-9 rounded-lg text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#006FEF]"
        >
          {raise.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Submit Dispute
        </Button>
      </div>
    </div>
  );
}
