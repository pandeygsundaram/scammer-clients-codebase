import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { genId } from "@/features/rental/studio/config/addStudio";
import {
  DeliverableItem,
  MixFormatPricing,
  ServicePricing,
} from "@/features/rental/studio/types/addStudio";
import { FileText, Plus, Trash2 } from "lucide-react";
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
    <div className="rounded-xl border border-zinc-200 p-5">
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
          onClick={() => addMixDeliverable(svc.key, format.id)}
        >
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      </div>

      {!format.deliverables || format.deliverables.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-zinc-100 py-8 text-center bg-zinc-50/30">
          <FileText className="h-6 w-6 mx-auto text-zinc-300 mb-2" />
          <p className="text-[13px] text-zinc-400 font-medium">
            No add-ons configured
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {format.deliverables.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-zinc-200 bg-zinc-50/50 p-3"
            >
              <div className="flex gap-3">
                <div className="flex-1 space-y-2">
                  <Input
                    value={item.heading}
                    onChange={(e) =>
                      updateMixDeliverable(
                        svc.key,
                        format.id,
                        item.id,
                        "heading",
                        e.target.value,
                      )
                    }
                    placeholder="Item Name (e.g. 5.1 Stems)"
                    className="h-9 text-[14px] font-medium bg-white focus-visible:ring-[#007FFF]"
                  />
                  <Input
                    value={item.description}
                    onChange={(e) =>
                      updateMixDeliverable(
                        svc.key,
                        format.id,
                        item.id,
                        "description",
                        e.target.value,
                      )
                    }
                    placeholder="Description"
                    className="h-9 text-[13px] bg-white text-zinc-600 focus-visible:ring-[#007FFF]"
                  />
                </div>
                <div className="w-[120px] space-y-2 shrink-0">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-zinc-500">
                      ₹
                    </span>
                    <Input
                      value={item.price}
                      onChange={(e) =>
                        updateMixDeliverable(
                          svc.key,
                          format.id,
                          item.id,
                          "price",
                          e.target.value,
                        )
                      }
                      placeholder="0"
                      className="h-9 pl-7 text-[14px] bg-white focus-visible:ring-[#007FFF]"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      deleteMixDeliverable(svc.key, format.id, item.id)
                    }
                    className="w-full h-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Remove
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
