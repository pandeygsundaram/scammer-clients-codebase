import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { PolicyItem, ServicePricing } from "../../types/addStudio";
import { genId } from "../../config/addStudio";
import { Dispatch, SetStateAction } from "react";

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
              {policy.isEditing ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={policy.heading}
                      onChange={(e) =>
                        updatePolicy(policy.id, "heading", e.target.value)
                      }
                      placeholder="Policy heading"
                      className="h-8 text-[13px] font-semibold flex-1 focus-visible:ring-[#007FFF]"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-md shrink-0"
                      onClick={() => deletePolicy(policy.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      className="h-8 w-8 bg-[#007FFF] hover:bg-[#0066CC] rounded-md shrink-0"
                      onClick={() =>
                        updatePolicy(policy.id, "isEditing", false)
                      }
                    >
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <Textarea
                    value={policy.details}
                    onChange={(e) =>
                      updatePolicy(policy.id, "details", e.target.value)
                    }
                    placeholder="Policy details..."
                    className="min-h-[50px] text-[12px] focus-visible:ring-[#007FFF]"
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
                          onClick={() =>
                            updatePolicy(policy.id, "isEditing", true)
                          }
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
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
