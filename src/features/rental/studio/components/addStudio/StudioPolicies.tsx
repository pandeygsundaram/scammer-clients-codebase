import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { PolicyItem, ServicePricing } from "../../types/addStudio";
import { genId } from "../../config/addStudio";
import { Dispatch, SetStateAction } from "react";
import { PolicyCard } from "./PolicyCard";

interface StudioPoliciesProps {
  setPolicies: Dispatch<SetStateAction<PolicyItem[]>>;
  policies: PolicyItem[];
}

export const StudioPolicies = ({
  setPolicies,
  policies,
}: StudioPoliciesProps) => {
  const addPolicy = () => {
    setPolicies((items) => [
      ...items,
      {
        id: genId(),
        heading: "New Policy",
        details: "Enter policy details...",
        isEditing: true,
      },
    ]);
  };

  return (
    <section id="section-policies">
      <div>
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-100">
          <div className="space-y-1">
            <h3 className="text-[15px] font-semibold text-zinc-900">
              Studio Policies
            </h3>
            <p className="text-[13px] text-zinc-500">
              Define rules, cancellation terms, and usage guidelines.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-[12px] font-medium gap-1.5 bg-white hover:bg-zinc-50 text-zinc-700"
            onClick={addPolicy}
          >
            <Plus className="h-3.5 w-3.5" /> Add Policy
          </Button>
        </div>
        <div className="space-y-3">
          {policies.map((policy) => (
            <div
              key={policy.id}
              className="group rounded-lg border border-zinc-200 bg-white p-3 hover:border-zinc-300 transition-colors"
            >
              <PolicyCard policy={policy} setPolicies={setPolicies} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
