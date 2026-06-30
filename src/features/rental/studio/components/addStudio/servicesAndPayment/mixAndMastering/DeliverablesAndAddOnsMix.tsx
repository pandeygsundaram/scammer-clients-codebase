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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { genId } from "@/features/rental/studio/config/addStudio";
import {
  DeliverableItem,
  MixFormatPricing,
  ServicePricing,
} from "@/features/rental/studio/types/addStudio";
import { Dispatch, SetStateAction } from "react";

interface DeliverablesAndAddOnsProps {
  svc: { key: string; label: string; description: string };
  format: MixFormatPricing;
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
}

export const DeliverablesAndAddOnsMix = ({
  svc,
  format,
  setServices,
}: DeliverablesAndAddOnsProps) => {
  const addMixDeliverable = (serviceKey: string, formatId: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                deliverables: [
                  ...(f.deliverables || []),
                  {
                    id: genId(),
                    heading: "",
                    description: "",
                    price: "",
                    isEditing: true,
                  },
                ],
              }
            : f,
        ),
      },
    }));
  };

  const updateMixDeliverable = (
    serviceKey: string,
    formatId: string,
    deliverableId: string,
    field: keyof DeliverableItem,
    value: string | boolean,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                deliverables: f.deliverables?.map((d) =>
                  d.id === deliverableId ? { ...d, [field]: value } : d,
                ),
              }
            : f,
        ),
      },
    }));
  };

  const deleteMixDeliverable = (
    serviceKey: string,
    formatId: string,
    deliverableId: string,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                deliverables: f.deliverables?.filter(
                  (d) => d.id !== deliverableId,
                ),
              }
            : f,
        ),
      },
    }));
  };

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
              {format.fullPackageDiscount &&
              Number(format.fullPackageDiscount) > 0 ? (
                <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                  {format.fullPackageDiscount}% BUNDLE SAVE
                </span>
              ) : format.fullPackagePrice &&
                Number(format.fullPackagePrice) > 0 ? (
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
          onClick={() => addMixDeliverable(svc.key, format.id)}
        >
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      </div>

      {format.fullPackageDiscount &&
      Number(format.fullPackageDiscount) > 0 ? (
        <div className="mb-4 rounded-lg bg-emerald-50/50 border border-emerald-100 px-3 py-2.5 flex items-start gap-2.5">
          <div className="mt-0.5 h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Percent className="h-2.5 w-2.5" />
          </div>
          <div>
            <p className="text-[12px] font-medium text-emerald-800">
              Bundle Discount Active
            </p>
            <p className="text-[11px] text-emerald-600 mt-0.5 leading-relaxed">
              A {format.fullPackageDiscount}% discount from the Full Movie
              Package is automatically applied to all add-on prices below.
            </p>
          </div>
        </div>
      ) : format.fullPackagePrice && Number(format.fullPackagePrice) > 0 ? (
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

      {!format.deliverables || format.deliverables.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
          <FileText className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
          <p className="text-[13px] text-zinc-400 font-medium">
            No deliverables added yet
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {format.deliverables.map((del) => (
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
                          updateMixDeliverable(
                            svc.key,
                            format.id,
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
                          updateMixDeliverable(
                            svc.key,
                            format.id,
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
                        updateMixDeliverable(
                          svc.key,
                          format.id,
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
                      onClick={() => deleteMixDeliverable(svc.key, format.id, del.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 text-[12px] bg-[#007FFF] hover:bg-[#0066CC] px-4"
                      onClick={() =>
                        updateMixDeliverable(svc.key, format.id, del.id, "isEditing", false)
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
                    {format.fullPackageDiscount &&
                    Number(format.fullPackageDiscount) > 0 ? (
                      <div className="flex flex-col items-end gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12px] text-zinc-400 line-through">
                            ₹{del.price || "0"}
                          </span>
                          <ArrowRight className="h-3 w-3 text-zinc-300" />
                          <span className="text-[13px] font-bold text-zinc-900">
                            ₹
                            {Math.round(
                              Number(del.price || 0) *
                                (1 -
                                  Number(format.fullPackageDiscount || 0) /
                                    100),
                            ).toLocaleString()}
                          </span>
                        </div>
                        <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100">
                          Save ₹
                          {Math.round(
                            Number(del.price || 0) *
                              (Number(format.fullPackageDiscount || 0) / 100),
                          ).toLocaleString()}
                        </span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                        ₹{del.price || "0"}
                      </span>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-400 hover:bg-zinc-100 rounded-lg"
                      onClick={() =>
                        updateMixDeliverable(svc.key, format.id, del.id, "isEditing", true)
                      }
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-400 hover:bg-red-50 hover:text-red-500 rounded-lg"
                      onClick={() => deleteMixDeliverable(svc.key, format.id, del.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
