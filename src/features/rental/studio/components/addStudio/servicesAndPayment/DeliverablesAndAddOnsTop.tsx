import {
  ArrowRight,
  Check,
  FileText,
  Info,
  Pencil,
  Percent,
  Plus,
  Trash2,
} from "lucide-react";
import { DeliverableItem, ServicePricing } from "../../../types/addStudio";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  formatMoneyAmount,
  getDeliverableBundlePricing,
  parseDiscountPercent,
  parseMoneyAmount,
} from "../../../utils/deliverablePricing";

interface DeliverablesAndAddOnsTopProps {
  pricing: ServicePricing;
  updateDeliverable: (
    serviceKey: string,
    id: string,
    field: keyof DeliverableItem,
    value: string | boolean,
  ) => void;
  svc: { key: string; label: string; description: string };
  deleteDeliverable: (serviceKey: string, id: string) => void;
  addDeliverable: (serviceKey: string) => void;
}

export const DeliverablesAndAddOnsTop = ({
  pricing,
  updateDeliverable,
  svc,
  addDeliverable,
  deleteDeliverable,
}: DeliverablesAndAddOnsTopProps) => {
  const bundleDiscount = parseDiscountPercent(pricing.fullPackageDiscount);

  return (
    <div className="rounded-xl border border-zinc-200 p-5 mt-4">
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
              {bundleDiscount > 0 ? (
                <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                  {bundleDiscount}% BUNDLE SAVE
                </span>
              ) : parseMoneyAmount(pricing.fullPackagePrice) > 0 ? (
                <span className="inline-flex items-center rounded-md bg-zinc-100 px-2 py-1 text-[10px] font-medium text-zinc-500 border border-zinc-200">
                  NO BUNDLE DISCOUNT
                </span>
              ) : null}
            </div>
            <p className="text-[13px] text-zinc-500">
              Configure extra services and file types
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-9 text-[13px] gap-1.5 font-medium hover:bg-zinc-50"
          onClick={() => addDeliverable(svc.key)}
        >
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      </div>

      {bundleDiscount > 0 ? (
        <div className="mb-4 rounded-lg bg-emerald-50/50 border border-emerald-100 px-3 py-2.5 flex items-start gap-2.5">
          <div className="mt-0.5 h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Percent className="h-2.5 w-2.5" />
          </div>
          <div>
            <p className="text-[12px] font-medium text-emerald-800">
              Bundle Discount Active
            </p>
            <p className="text-[11px] text-emerald-600 mt-0.5 leading-relaxed">
              A {bundleDiscount}% discount from the Full Movie Package is
              automatically applied to all add-on prices below.
            </p>
          </div>
        </div>
      ) : parseMoneyAmount(pricing.fullPackagePrice) > 0 ? (
        <div className="mb-4 rounded-lg bg-blue-50/50 border border-blue-100 px-3 py-2.5 flex items-start gap-2.5">
          <div className="mt-0.5 h-4 w-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Info className="h-2.5 w-2.5" />
          </div>
          <div>
            <p className="text-[12px] font-medium text-blue-800">
              No Bundle Discount Applied
            </p>
            <p className="text-[11px] text-blue-600 mt-0.5 leading-relaxed">
              Set a <strong>Bundle Discount %</strong> in the Full Movie Package
              section above to automatically apply savings to these items.
            </p>
          </div>
        </div>
      ) : null}

      {pricing.deliverables.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
          <FileText className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
          <p className="text-[13px] text-zinc-400 font-medium">
            No deliverables added yet
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pricing.deliverables.map((del) => {
            const bundlePricing = getDeliverableBundlePricing(
              del.price,
              pricing.fullPackageDiscount,
            );

            return (
              <div
                key={del.id}
                className="rounded-xl border border-zinc-200 bg-white p-4"
              >
                {del.isEditing ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <Label className="text-[11px] font-medium text-zinc-500 mb-1.5 block">
                          Item Name
                        </Label>
                        <Input
                          value={del.heading}
                          onChange={(e) =>
                            updateDeliverable(
                              svc.key,
                              del.id,
                              "heading",
                              e.target.value,
                            )
                          }
                          placeholder="e.g. Raw Files"
                          className="h-10 text-[14px] focus-visible:ring-[#007FFF]"
                        />
                      </div>
                      <div className="w-[140px]">
                        <Label className="text-[11px] font-medium text-zinc-500 mb-1.5 block">
                          Price (₹)
                        </Label>
                        <Input
                          value={del.price}
                          onChange={(e) =>
                            updateDeliverable(
                              svc.key,
                              del.id,
                              "price",
                              e.target.value,
                            )
                          }
                          placeholder="0"
                          className="h-10 text-[14px] focus-visible:ring-[#007FFF]"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-[11px] font-medium text-zinc-500 mb-1.5 block">
                        Description
                      </Label>
                      <Input
                        value={del.description}
                        onChange={(e) =>
                          updateDeliverable(
                            svc.key,
                            del.id,
                            "description",
                            e.target.value,
                          )
                        }
                        placeholder="Brief details about this add-on..."
                        className="h-10 text-[14px] focus-visible:ring-[#007FFF]"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-[12px] text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => deleteDeliverable(svc.key, del.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 text-[12px] bg-[#007FFF] hover:bg-[#0066CC] px-4"
                        onClick={() =>
                          updateDeliverable(
                            svc.key,
                            del.id,
                            "isEditing",
                            false,
                          )
                        }
                      >
                        <Check className="h-3.5 w-3.5 mr-1.5" /> Done
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-semibold text-zinc-900 mb-1">
                        {del.heading || "Untitled Item"}
                      </p>
                      <p className="text-[13px] text-zinc-500">
                        {del.description || "No description provided."}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {bundleDiscount > 0 ? (
                        <div className="flex flex-col items-end gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[12px] text-zinc-400 line-through">
                              ₹{formatMoneyAmount(bundlePricing.original)}
                            </span>
                            <ArrowRight className="h-3 w-3 text-zinc-300" />
                            <span className="text-[13px] font-bold text-zinc-900">
                              ₹{formatMoneyAmount(bundlePricing.discounted)}
                            </span>
                          </div>
                          <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100">
                            Save ₹{formatMoneyAmount(bundlePricing.savings)}
                          </span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                          ₹{formatMoneyAmount(del.price)}
                        </span>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:bg-zinc-100 rounded-lg"
                        onClick={() =>
                          updateDeliverable(svc.key, del.id, "isEditing", true)
                        }
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:bg-red-50 hover:text-red-500 rounded-lg"
                        onClick={() => deleteDeliverable(svc.key, del.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
