import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, Pencil, Trash2, Zap } from "lucide-react";
import { PolicyItem } from "../../types/addStudio";
import { Dispatch, SetStateAction } from "react";

interface PolicyCardProps {
  policy: PolicyItem;
  setPolicies: Dispatch<SetStateAction<PolicyItem[]>>;
}

export const PolicyCard = ({ policy, setPolicies }: PolicyCardProps) => {
  const canSave = policy.heading.trim().length > 0;

  const updatePolicy = (
    id: string,
    field: keyof PolicyItem,
    value: string | boolean,
  ) => {
    setPolicies((items) =>
      items.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    );
  };
  const deletePolicy = (id: string) => {
    setPolicies((items) => items.filter((i) => i.id !== id));
  };
  return (
    <>
      {policy.isEditing ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Input
              value={policy.heading}
              onChange={(e) =>
                updatePolicy(policy.id, "heading", e.target.value)
              }
              placeholder="Policy heading"
              className="h-9 text-[13px] font-semibold flex-1 focus-visible:ring-[#007FFF] border-zinc-200 rounded-lg shadow-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-md shrink-0"
              onClick={() => deletePolicy(policy.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              disabled={!canSave}
              className="h-9 w-9 bg-[#007FFF] hover:bg-[#0066CC] rounded-lg shrink-0 text-white shadow-sm disabled:opacity-40 disabled:pointer-events-none"
              onClick={() => updatePolicy(policy.id, "isEditing", false)}
            >
              <Check className="h-4 w-4" />
            </Button>
          </div>
          <Textarea
            value={policy.details}
            onChange={(e) => updatePolicy(policy.id, "details", e.target.value)}
            placeholder="Enter policy details..."
            className="min-h-[60px] text-[13px] bg-[#F3F3F5] border border-transparent focus-visible:!border-[#007FFF] focus-visible:!ring-0 focus-visible:!ring-offset-0 outline-none focus:outline-none rounded-lg resize-none p-3 placeholder:text-zinc-600 shadow-none"
          />
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <div className="mt-2 h-1.5 w-1.5 rounded-full bg-zinc-200 shrink-0 group-hover:bg-[#007FFF] transition-colors" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-zinc-900 leading-tight py-0.5 text-[14px]">
                {policy.heading}
              </p>
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity -mt-0.5 -mr-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-zinc-400 hover:text-zinc-600 rounded-md"
                  onClick={() => updatePolicy(policy.id, "isEditing", true)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-zinc-400 hover:text-red-500 rounded-md"
                  onClick={() => deletePolicy(policy.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <p className="text-[12px] text-zinc-500 leading-relaxed mt-0.5">
              {policy.details}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
