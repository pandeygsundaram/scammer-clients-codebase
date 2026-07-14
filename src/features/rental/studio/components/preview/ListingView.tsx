import { useState, useMemo } from "react";
import {
  Cable,
  Check,
  Eye,
  ImageIcon,
  MapPin,
  Zap,
  Calendar,
} from "lucide-react";
import { typeIcons } from "../../config/addStudio";
import {
  DynSection,
  GalleryPhoto,
  PolicyItem,
  StudioType,
} from "../../types/addStudio";
import { useGetStates } from "../../api/queries";

type ListingViewProps = {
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
};

export const ListingView = ({
  photos,
  name,
  responseTime,
  establishedYear,
  subType,
  studioType,
  studioState,
  about,
  selectedIntegrations,
  features,
  equipmentSections,
  policies,
  location,
}: ListingViewProps) => {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (secId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [secId]: !prev[secId],
    }));
  };

  const { data: states } = useGetStates();
  const statesData = Array.isArray(states) ? states : (states?.data?.results || states?.data || []);
  const selectedStateObj = statesData.find((s: any) => s.id === studioState);
  const stateName = selectedStateObj?.name || "";
  const cityName = selectedStateObj?.cities?.find((c: any) => c.id === location)?.name || "";

  const visibleEquipmentSections = useMemo(() => {
    return (equipmentSections || [])
      .map((sec: any) => ({
        ...sec,
        fields: (sec.fields || []).filter(
          (f: any) =>
            f.value !== undefined &&
            f.value !== null &&
            String(f.value).trim() !== "",
        ),
      }))
      .filter((sec: any) => sec.fields.length > 0);
  }, [equipmentSections]);

  return (
    <>
      {/* ── Gallery Hero ── */}
      <div className="relative">
        {photos.length > 0 ? (
          <div className="relative">
            <div className="h-[180px] overflow-hidden">
              <img
                src={photos[0].url}
                alt={photos[0].name}
                className="w-full h-full object-cover"
              />
            </div>
            {photos.length > 1 && (
              <div className="grid grid-cols-3 gap-[1px] bg-zinc-200">
                {photos.slice(1, 4).map((p: any, idx: number) => (
                  <div key={p.id} className="relative h-[56px] overflow-hidden">
                    <img
                      src={p.url}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                    {idx === 2 && photos.length > 4 && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="text-white text-[13px] font-semibold">
                          +{photos.length - 4}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="h-[180px] bg-zinc-50 flex flex-col items-center justify-center border-b border-zinc-100">
            <ImageIcon className="h-8 w-8 text-zinc-200 mb-1.5" />
            <p className="text-[13px] text-zinc-300">No photos yet</p>
          </div>
        )}
      </div>

      {/* ── Title Card ── */}
      <div className="px-5 pt-5 pb-4 border-b border-zinc-100">
        <div className="flex items-center gap-2 mb-2.5 flex-wrap">
          {(() => {
            const TIcon = typeIcons[studioType as StudioType];
            return (
              <span className="inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1 text-[12px] font-semibold bg-zinc-900/8 text-zinc-700 border border-zinc-900/12">
                <TIcon className="h-3.5 w-3.5" />
                {studioType}
              </span>
            );
          })()}
        </div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-[18px] font-semibold text-zinc-900 tracking-tight truncate">
              {name || (
                <span className="text-zinc-300 italic">Studio Name</span>
              )}
            </h3>
            {(location || studioState) && (
              <div className="flex items-center gap-1.5 mt-1">
                <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-[13px] text-zinc-500 truncate">
                  {[
                    cityName,
                    stateName,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Quick stats */}
        {(responseTime ||
          establishedYear ||
          selectedIntegrations.length > 0) && (
            <div className="flex items-center gap-2.5 mt-3.5 flex-wrap">
              {responseTime && (
                <div className="flex items-center gap-1.5 bg-zinc-100 rounded-md px-2.5 py-1">
                  <Zap className="h-3.5 w-3.5 text-zinc-500" />
                  <span className="text-[12px] text-zinc-600 font-medium">
                    {responseTime}
                  </span>
                </div>
              )}
              {establishedYear && (
                <div className="flex items-center gap-1.5 bg-zinc-100 rounded-md px-2.5 py-1">
                  <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                  <span className="text-[12px] text-zinc-600 font-medium">
                    Est. {establishedYear}
                  </span>
                </div>
              )}
              {selectedIntegrations.length > 0 && (
                <div className="flex items-center gap-1.5 bg-zinc-100 rounded-md px-2.5 py-1">
                  <Cable className="h-3.5 w-3.5 text-zinc-500" />
                  <span className="text-[12px] text-zinc-600 font-medium">
                    {selectedIntegrations.length} integrations
                  </span>
                </div>
              )}
            </div>
          )}
      </div>

      {/* ── About ── */}
      {about && (
        <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
          <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-2">
            About
          </p>
          <p className="text-[14px] text-zinc-600 leading-relaxed line-clamp-4">
            {about}
          </p>
        </div>
      )}

      {/* ── Amenities ── */}
      {features.length > 0 && (
        <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
          <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-3">
            Amenities
          </p>
          <div className="flex flex-wrap gap-2">
            {features.map((f: any) => (
              <span
                key={f}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-zinc-50 border border-zinc-200 text-zinc-700 px-2 py-1 text-[13px]"
              >
                <Check className="h-3.5 w-3.5 text-[#007FFF]" />
                {f}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Integrations ── */}
      {selectedIntegrations.length > 0 && (
        <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
          <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-3">
            Workflows
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedIntegrations.map((intg: any) => (
              <span
                key={intg}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-zinc-50 border border-zinc-200 text-zinc-700 px-2 py-1 text-[13px]"
              >
                <Check className="h-3.5 w-3.5 text-[#007FFF]" />
                {intg}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Equipment ── */}
      {visibleEquipmentSections.length > 0 && (
        <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
          <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-3">
            Equipment & Specs
          </p>
          <div className="space-y-2.5">
            {visibleEquipmentSections.slice(0, 5).map((sec: any) => (
              <div
                key={sec.id}
                className="rounded-xl border border-zinc-200 overflow-hidden"
              >
                <div className="flex items-center gap-2 px-3.5 py-2.5 bg-zinc-50">
                  <div className="h-2 w-2 rounded-full bg-[#007FFF]" />
                  <span className="text-[13px] font-medium text-zinc-800 flex-1 truncate">
                    {sec.title}
                  </span>
                  <span className="text-[11px] text-zinc-400 bg-white rounded-full border border-zinc-200 px-2 py-0.5 font-medium">
                    {sec.fields.length}
                  </span>
                </div>
                <div className="px-3.5 py-2 bg-white">
                  {(expandedSections[sec.id] ? sec.fields : sec.fields.slice(0, 3)).map((f: any) => (
                    <div
                      key={f.id}
                      className="flex items-baseline gap-2.5 py-1.5 border-b border-zinc-50 last:border-0"
                    >
                      <span className="text-[12px] text-zinc-400 shrink-0 w-[100px] truncate">
                        {f.label}
                      </span>
                      <span className="text-[13px] text-zinc-700 truncate">
                        {f.value}
                      </span>
                    </div>
                  ))}
                  {sec.fields.length > 3 && (
                    <button
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      className="text-[12px] text-[#007FFF] hover:underline py-1.5 font-medium block text-left cursor-pointer"
                    >
                      {expandedSections[sec.id] ? "Show less" : `+${sec.fields.length - 3} more`}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {visibleEquipmentSections.length > 5 && (
              <p className="text-[13px] text-[#007FFF] font-medium text-center pt-1">
                +{visibleEquipmentSections.length - 5} more sections
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Policies ── */}
      {policies.length > 0 && (
        <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
          <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-3">
            Policies
          </p>
          <div className="space-y-3">
            {policies.slice(0, 4).map((p: PolicyItem) => (
              <div key={p.id} className="flex items-start gap-3">
                <div className="mt-[7px] h-1.5 w-1.5 rounded-full bg-[#007FFF] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-800 text-[14px]">
                    {p.heading}
                  </p>
                  <p className="text-zinc-400 line-clamp-1 mt-0.5 text-[13px]">
                    {p.details}
                  </p>
                </div>
              </div>
            ))}
            {policies.length > 4 && (
              <p className="text-[12px] text-[#007FFF] font-medium pl-8">
                +{policies.length - 4} more policies
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Empty state ── */}
      {!name &&
        !location &&
        !studioState &&
        !about &&
        photos.length === 0 &&
        subType.length === 0 &&
        features.length === 0 &&
        visibleEquipmentSections.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="relative mb-5">
              <div className="h-16 w-16 rounded-2xl bg-[#007FFF]/8 border border-[#007FFF]/10 flex items-center justify-center">
                <Eye className="h-7 w-7 text-[#007FFF]/25" />
              </div>
              <div className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-[#007FFF]/15 animate-pulse" />
            </div>
            <h4 className="text-[15px] font-semibold text-zinc-400">
              Your listing preview
            </h4>
            <p className="text-[13px] text-zinc-400 mt-1.5 max-w-[240px] leading-relaxed">
              Start filling the form — your studio listing will build up here in
              real-time.
            </p>
          </div>
        )}
    </>
  );
};
