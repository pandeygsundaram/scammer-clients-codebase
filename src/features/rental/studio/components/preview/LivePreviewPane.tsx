import { Calendar } from "@/features/cast-crew/components/Settings/settings/profile/DateField";
import { cn } from "@/lib/utils";
import { Building2, CreditCard, Eye } from "lucide-react";
import { ListingView } from "./ListingView";
import { BookingFormView } from "./BookingFormView";
import {
  DynSection,
  GalleryPhoto,
  PolicyItem,
  ServicePricing,
  StudioType,
} from "../../types/addStudio";

type LivePreviewPanelProps = {
  photos: GalleryPhoto[];
  name: string;
  responseTime: string;
  establishedYear: string;
  subType: string[];
  studioType: StudioType;
  studioState: string;
  about: string;
  selectedIntegrations: string[];
  features: string[];
  policies: PolicyItem[];
  equipmentSections: DynSection[];
  location: string;
  previewMode: "listing" | "booking";
  setPreviewMode: (previewMode: "listing" | "booking") => void;
  services: Record<string, ServicePricing>;
  serviceFields?: unknown;
  gstSlab?: string | null;
};

export const LivePreviewPanel = ({
  previewMode,
  about,
  setPreviewMode,
  features,
  equipmentSections,
  selectedIntegrations,
  subType,
  studioType,
  studioState,
  responseTime,
  establishedYear,
  policies,
  name,
  photos,
  services,
  location,
  serviceFields,
  gstSlab,
}: LivePreviewPanelProps) => {
  return (
    <>
      <div className="w-[400px] shrink-0 border-l border-zinc-200 bg-white flex flex-col overflow-hidden">
        {/* Preview header */}
        <div className="shrink-0 border-b border-zinc-100 bg-zinc-50/50">
          <div className="px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#007FFF]/10">
                <Eye className="h-3.5 w-3.5 text-[#007FFF]" />
              </div>
              <span className="text-[13px] font-semibold text-zinc-700">
                Live Preview
              </span>
            </div>
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider bg-zinc-100 rounded-full px-2 py-0.5">
              Updates in real-time
            </span>
          </div>
          {/* View Toggle */}
          <div className="px-5 pb-3 flex gap-1">
            <button
              type="button"
              onClick={() => setPreviewMode("listing")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium transition-all",
                previewMode === "listing"
                  ? "bg-[#007FFF] text-white shadow-sm"
                  : "bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-700",
              )}
            >
              <Building2 className="h-3.5 w-3.5" />
              Listing View
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("booking")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium transition-all",
                previewMode === "booking"
                  ? "bg-[#007FFF] text-white shadow-sm"
                  : "bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-700",
              )}
            >
              <CreditCard className="h-3.5 w-3.5" />
              Booking Form View
            </button>
          </div>
        </div>

        {/* Preview content */}
        <div
          className="flex-1 overflow-y-auto bg-white"
          style={{ overscrollBehavior: "contain" }}
        >
          {/* ═══════════════════════════════════════════════
                    LISTING VIEW
                    ═══════════════════════════════════════════════ */}
          {previewMode === "listing" && (
            <ListingView
              photos={photos}
              name={name}
              responseTime={responseTime}
              establishedYear={establishedYear}
              subType={subType}
              studioType={studioType}
              studioState={studioState}
              about={about}
              selectedIntegrations={selectedIntegrations}
              features={features}
              equipmentSections={equipmentSections}
              policies={policies}
              location={location}
            />
          )}
          {previewMode === "booking" && (
            <BookingFormView
              services={services}
              studioType={studioType}
              serviceFields={serviceFields}
              gstSlab={gstSlab}
            />
          )}
        </div>
      </div>
    </>
  );
};
