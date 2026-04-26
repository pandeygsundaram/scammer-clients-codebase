import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Plus, Trash2 } from "lucide-react";
import { DeliverableItem, ServicePricing } from "../../../types/addStudio";

interface DeliverablesAndAddOnsProps {
  pricing: ServicePricing;
  updateDeliverable: (
    serviceKey: string,
    deliverableId: string,
    field: keyof DeliverableItem,
    value: any,
  ) => void;
  addDeliverable: (serviceKey: string) => void;
  deleteDeliverable: (serviceKey: string, id: string) => void;
  svc: { key: string; label: string; description: string };
}

export const DeliverablesAndAddOns = ({
  pricing,
  updateDeliverable,
  addDeliverable,
  deleteDeliverable,
  svc,
}: DeliverablesAndAddOnsProps) => {
  return (
    <div className="rounded-xl border border-zinc-200 p-5 bg-white shadow-sm mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-sky-50 flex items-center justify-center shrink-0">
            <FileText className="h-4.5 w-4.5 text-sky-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[14px] font-semibold text-zinc-900">
                Deliverables & Add-ons
              </p>
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                50% BUNDLE SAVE
              </span>
            </div>
            <p className="text-[13px] text-zinc-500">
              Extra formats, stems, or services
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-9 text-[13px] gap-1.5 border-sky-200 text-sky-600 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-300 font-medium"
          onClick={() => addDeliverable(svc.key)}
        >
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      </div>

      {pricing.deliverables.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
          <FileText className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
          <p className="text-[13px] text-zinc-400 font-medium">
            No additional deliverables configured
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pricing.deliverables.map((item) => (
            <div
              key={item.id}
              className="group rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-zinc-300"
            >
              <div className="flex items-start gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <Input
                        value={item.heading}
                        onChange={(e) =>
                          updateDeliverable(
                            svc.key,
                            item.id,
                            "heading",
                            e.target.value,
                          )
                        }
                        className="h-9 text-[14px] font-medium border-zinc-200 focus-visible:ring-[#007FFF] mb-2"
                        placeholder="Item Name (e.g., M&E Stems)"
                      />
                      <Textarea
                        value={item.description}
                        onChange={(e) =>
                          updateDeliverable(
                            svc.key,
                            item.id,
                            "description",
                            e.target.value,
                          )
                        }
                        className="min-h-[60px] text-[13px] resize-none border-zinc-200 focus-visible:ring-[#007FFF]"
                        placeholder="Description of what is included..."
                      />
                    </div>
                    <div className="w-[120px] shrink-0">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                          ₹
                        </span>
                        <Input
                          value={item.price}
                          onChange={(e) =>
                            updateDeliverable(
                              svc.key,
                              item.id,
                              "price",
                              e.target.value,
                            )
                          }
                          className="pl-6 h-9 text-[13px] border-zinc-200 focus-visible:ring-[#007FFF]"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteDeliverable(svc.key, item.id)}
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
