"use client";

import { useEffect, useRef, useState } from "react";
import {
  DynSection,
  GalleryPhoto,
  LayoutItem,
  PolicyItem,
  ServicePricing,
  StudioForm,
  StudioType,
  subtypeDetailConfig,
  WorkstationItem,
} from "../../types/addStudio";
import { TypeCards } from "./TypeCards";
import {
  defaultLayouts,
  defaultPolicies,
  defaultWorkstations,
  formTabs,
  sectionNav,
  serviceConfig,
} from "../../config/addStudio";
import {
  buildSectionsFromConfig,
  buildServiceConfig,
  dedupeLayoutsByName,
  findServiceFieldForKey,
  assignOrphanServiceRates,
  stampServiceIds,
} from "../../utils/addStudio";
import {
  pickBestServiceRates,
  resolveServiceRateCode,
} from "@/lib/rental/serviceRates";
import {
  VARIANT_CODE_TO_MIX_FORMAT_ID,
  getVariantRateEntries,
  resolveVariantCode,
  resolveVariantFullMoviePackage,
} from "@/lib/rental/mixMastering";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabBar } from "./TabBar";
import { BasicInfo } from "./BasicInfo";
import { LayoutAndEquipment } from "./LayoutAndEquipment";
import Modal from "@/components/ui/Modal";
import { ServicesAndPayment } from "./servicesAndPayment/ServicesAndPayment";
import { GstTab } from "./GstTab";
import { StudioPolicies } from "./StudioPolicies";
import { useGetServicesField, useRentalCategories } from "../../api/queries";
import { LivePreview } from "@/components/workspace/social-media/LivePreview";
import { LivePreviewPanel } from "../preview/LivePreviewPane";

interface AddStudioPanelProps {
  open: boolean;
  onClose: () => void;
  onSave: (studio: any) => void;
  studioType: StudioType;
  setStudioType: (studioType: StudioType) => void;
  editingStudio?: any | null;
}

export const AddStudioPanel = ({
  open,
  onClose,
  onSave,
  studioType,
  setStudioType,
  editingStudio = null,
}: AddStudioPanelProps) => {
  const { data, isLoading, error } = useRentalCategories("studio");
  const { data: serviceFields } = useGetServicesField(
    data?.data?.results?.filter((item: any) =>
      item?.name?.includes(studioType),
    )?.[0]?.code,
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const prevSubTypeRef = useRef<string>("");
  const [subType, setSubType] = useState<string[]>([]);
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [features, setFeatures] = useState<string[]>([]);
  const [featureInput, setFeatureInput] = useState("");
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");
  const [gstSlab, setGstSlab] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<"listing" | "booking">(
    "listing",
  );

  const [form, setForm] = useState<StudioForm>({
    name: "",
    location: "",
    studioState: "",
    responseTime: "",
    establishedYear: "",
    about: "",
    gst: null,
  });

  const hasInitializedRef = useRef<string | null>(null);
  const serviceFieldsResultCount = serviceFields?.data?.results?.length ?? 0;

  // Populate form with editingStudio data when editingStudio changes
  useEffect(() => {
    if (!open) {
      hasInitializedRef.current = null;
      return;
    }

    // Wait for service field metadata before mapping pricing on edit
    if (editingStudio && serviceFieldsResultCount === 0) return;

    // Determine the unique key for initialization:
    // If editingStudio is present, we initialize when editingStudio or studioType changes.
    // If editingStudio is null, we only initialize once per open session.
    const initKey = editingStudio 
      ? `${editingStudio.id || editingStudio.rental_item?.id || "edit"}::${studioType}::${serviceFieldsResultCount}`
      : "new";

    if (hasInitializedRef.current === initKey) return;
    hasInitializedRef.current = initKey;

    if (editingStudio) {
      setForm({
        name: editingStudio?.rental_item?.name || "",
        location: editingStudio?.rental_item?.city?.id || "",
        studioState: editingStudio?.rental_item?.state?.id || "",
        responseTime: editingStudio?.response_time || editingStudio?.rental_item?.response_time || "",
        establishedYear: editingStudio?.established_year || editingStudio?.rental_item?.established_year || "",
        about: editingStudio?.rental_item?.description || editingStudio?.rental_item?.about || editingStudio?.description || "",
        gst: Number(editingStudio?.rental_item?.campaign_tax).toString() || null,
      });

      const mapServiceToSubType = (val: string) => {
        const clean = val.toLowerCase().trim();
        if (clean.includes("voice") || clean.includes("dubbing") || clean.includes("dialogue")) {
          return "Voice & Dialogue";
        }
        if (clean.includes("design") || clean.includes("sfx")) {
          return "Sound Design";
        }
        if (clean.includes("mix") || clean.includes("master") || clean.includes("mixing")) {
          return "Mix & Mastering";
        }
        if (clean.includes("editing")) {
          return "Editing";
        }
        if (clean.includes("colour") || clean.includes("color") || clean.includes("di")) {
          return "DI Colourist";
        }
        if (clean.includes("full")) {
          return studioType === "Audio" ? "Full Suite" : "Full Suite Studio";
        }
        return val;
      };

      const serviceRates = editingStudio?.service_rates || [];

      // Services / subtype selection
      let subTypesVal = editingStudio?.rental_item?.sub_types || editingStudio?.rental_item?.services || editingStudio?.sub_types || editingStudio?.services || [];
      if (typeof subTypesVal === "string") {
        try {
          subTypesVal = JSON.parse(subTypesVal);
        } catch (e) {
          subTypesVal = [];
        }
      }
      let mappedSubTypes: string[] = [];
      if (Array.isArray(subTypesVal)) {
        mappedSubTypes = subTypesVal.map((item: any) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object") {
            return item.name || item.code || item.title || "";
          }
          return "";
        }).filter(Boolean);
      }
      mappedSubTypes = mappedSubTypes.map(mapServiceToSubType);

      // If subTypes is empty, fallback to active service codes from service_rates
      if (mappedSubTypes.length === 0 && serviceRates.length > 0) {
        pickBestServiceRates(serviceRates).forEach((sr: any) => {
          const code = resolveServiceRateCode(sr);
          if (code) {
            const mapped = mapServiceToSubType(code);
            if (mapped && !mappedSubTypes.includes(mapped)) {
              mappedSubTypes.push(mapped);
            }
          }
        });
      }

      // Policies mapping
      const policiesVal = editingStudio?.rental_item?.policies || editingStudio?.policies || [];
      setPolicies(
        policiesVal.map((p: any) => ({
          id: p.id || p.heading || crypto.randomUUID(),
          heading: p.title || p.heading || "",
          details: p.description || p.details || "",
          isEditing: false,
        }))
      );

      // Features / amenities mapping
      let amenitiesVal = editingStudio?.amenities || editingStudio?.rental_item?.amenities || editingStudio?.rental_item?.features || [];
      if (typeof amenitiesVal === "string") {
        try {
          amenitiesVal = JSON.parse(amenitiesVal);
        } catch (e) {
          amenitiesVal = [];
        }
      }
      let mappedAmenities: string[] = [];
      if (Array.isArray(amenitiesVal)) {
        mappedAmenities = amenitiesVal.map((item: any) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object") {
            return item.name || item.code || item.title || "";
          }
          return "";
        }).filter(Boolean);
      }
      setFeatures(mappedAmenities);

      // GST Slab
      setGstSlab(Number(editingStudio?.rental_item?.campaign_tax).toString() || null,);

      // Integrations / tags mapping
      let tagsVal = editingStudio?.tags || editingStudio?.rental_item?.tags || [];
      if (typeof tagsVal === "string") {
        try {
          tagsVal = JSON.parse(tagsVal);
        } catch (e) {
          tagsVal = [];
        }
      }
      let mappedTags: string[] = [];
      if (Array.isArray(tagsVal)) {
        mappedTags = tagsVal.map((item: any) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object") {
            return item.name || item.code || item.title || "";
          }
          return "";
        }).filter(Boolean);
      }
      setSelectedIntegrations(mappedTags);

      // Layouts / equipment sections
      const layoutsVal = dedupeLayoutsByName(
        editingStudio?.layouts ||
          editingStudio?.rental_item?.layouts ||
          editingStudio?.agency_layout ||
          [],
      );
      if (Array.isArray(layoutsVal) && layoutsVal.length > 0) {
        setEquipmentSections(
          layoutsVal.map((l: any) => {
            let fieldDataObj = l.field_data || {};
            if (typeof fieldDataObj === "string") {
              try {
                fieldDataObj = JSON.parse(fieldDataObj);
              } catch (e) {
                fieldDataObj = {};
              }
            }
            return {
              id: l.id || crypto.randomUUID(),
              title: l.name || "",
              subtitle: l.description || "",
              fields: Object.entries(fieldDataObj).map(([label, value]: any) => ({
                id: crypto.randomUUID(),
                label,
                value: String(value),
              })),
              isCollapsed: false,
            };
          })
        );
      }

      // Photos
      const imagesVal = editingStudio?.rental_item?.images || editingStudio?.images || [];
      setPhotos(
        imagesVal.map((img: any) => ({
          id: img.id || crypto.randomUUID(),
          url: img.image || img.url || "",
          name: img.name || (img.image ? img.image.split("/").pop() : "image"),
          file: null as any,
        }))
      );

      // Services / pricing mapping
      const initialServices = buildServiceConfig(studioType);
      pickBestServiceRates(serviceRates).forEach((sr: any) => {
        const code = resolveServiceRateCode(sr);
        if (code && initialServices[code]) {
          if (code === "mix_mastering" && initialServices[code].rateType === "mix_master") {
            const mixFormats = (initialServices[code].mixFormats || []).map(
              (format) => ({ ...format }),
            );
            let hasEnabledFormat = false;

            (sr.variant || []).forEach((variantEntry: any) => {
              const variantCode = resolveVariantCode(variantEntry);
              const formatId = variantCode
                ? VARIANT_CODE_TO_MIX_FORMAT_ID[variantCode]
                : undefined;
              if (!formatId) return;

              const formatIndex = mixFormats.findIndex((f) => f.id === formatId);
              if (formatIndex < 0) return;

              const rates = getVariantRateEntries(variantEntry, sr);
              const hourlyRateObj = rates.find(
                (r: any) => r.rate_type?.unit === "hour",
              );
              const dayShiftRateObj = rates.find(
                (r: any) => r.rate_type?.unit === "day",
              );
              const perMinuteRateObj = rates.find(
                (r: any) => r.rate_type?.unit === "minute",
              );
              const perReelRateObj = rates.find(
                (r: any) => r.rate_type?.unit === "reel",
              );
              const discountsVal =
                perReelRateObj?.rate_type_discount ||
                perReelRateObj?.discounts ||
                [];
              const volumeDiscountTiers = discountsVal.map((d: any) => ({
                id: d.id || crypto.randomUUID(),
                quantity: String(d.value || ""),
                unit: "reels" as const,
                percentOff: String(d.discount_percent || ""),
              }));
              const deliverablesVal =
                variantEntry.service_deliverable || variantEntry.deliverables || [];
              const deliverables = deliverablesVal.map((d: any) => ({
                id: d.id || crypto.randomUUID(),
                heading: d.name || d.heading || "",
                description: d.description || "",
                price: String(d.price || ""),
                isEditing: false,
              }));

              const moviePackage = resolveVariantFullMoviePackage(variantEntry);

              mixFormats[formatIndex] = {
                ...mixFormats[formatIndex],
                enabled: true,
                variantId: variantEntry.id,
                hourlyRateId: hourlyRateObj?.id,
                dayShiftRateId: dayShiftRateObj?.id,
                perMinuteRateId: perMinuteRateObj?.id,
                perReelRateId: perReelRateObj?.id,
                fullMoviePricingId: moviePackage.fullMoviePricingId,
                hourlyRate: hourlyRateObj
                  ? String(hourlyRateObj.price || "")
                  : "",
                dayShiftRate: dayShiftRateObj
                  ? String(dayShiftRateObj.price || "")
                  : "",
                perMinuteRate: perMinuteRateObj
                  ? String(perMinuteRateObj.price || "")
                  : "",
                perReelRate: perReelRateObj
                  ? String(perReelRateObj.price || "")
                  : "",
                fullPackageMaxDuration: moviePackage.fullPackageMaxDuration,
                fullPackagePrice: moviePackage.fullPackagePrice,
                volumeDiscountTiers,
                deliverables,
              };
              hasEnabledFormat = true;
            });

            initialServices[code] = {
              ...initialServices[code],
              enabled: hasEnabledFormat,
              serviceRateId: sr.id,
              mixFormats,
            };
          } else {
            const rates = sr.rates || [];
            const hourlyRateObj = rates.find((r: any) => r.rate_type?.unit === "hour");
            const dayShiftRateObj = rates.find((r: any) => r.rate_type?.unit === "day");
            const perMinuteRateObj = rates.find((r: any) => r.rate_type?.unit === "minute");
            const perReelRateObj = rates.find((r: any) => r.rate_type?.unit === "reel");

            const isMinuteReel = initialServices[code].rateType === "minute_reel";
            const discountRateObj = isMinuteReel ? perReelRateObj : dayShiftRateObj;
            const discountsVal =
              discountRateObj?.rate_type_discount || discountRateObj?.discounts || [];
            const volumeDiscountTiers = discountsVal.map((d: any) => ({
              id: d.id || crypto.randomUUID(),
              days: String(d.value || ""),
              percentOff: String(d.discount_percent || ""),
            }));

            const deliverablesVal = sr.service_deliverable || sr.deliverables || [];
            const deliverables = deliverablesVal.map((d: any) => ({
              id: d.id || crypto.randomUUID(),
              heading: d.name || d.heading || "",
              description: d.description || "",
              price: String(d.price || ""),
              isEditing: false,
            }));

            initialServices[code] = {
              ...initialServices[code],
              enabled: true,
              serviceRateId: sr.id,
              hourlyRateId: hourlyRateObj?.id,
              dayShiftRateId: dayShiftRateObj?.id,
              perMinuteRateId: perMinuteRateObj?.id,
              perReelRateId: perReelRateObj?.id,
              hourlyRate: hourlyRateObj ? String(hourlyRateObj.price || "") : "",
              dayShiftRate: dayShiftRateObj ? String(dayShiftRateObj.price || "") : "",
              perMinuteRate: perMinuteRateObj ? String(perMinuteRateObj.price || "") : "",
              perReelRate: perReelRateObj ? String(perReelRateObj.price || "") : "",
              fullPackageMaxDuration: String(sr.full_movie_hour || ""),
              fullPackagePrice: String(sr.full_movie_price || ""),
              volumeDiscountTiers,
              deliverables,
            };
          }

          const mapped = mapServiceToSubType(code);
          if (mapped && !mappedSubTypes.includes(mapped)) {
            mappedSubTypes.push(mapped);
          }
        }
      });

      const assignedRateIds = new Set<string>();
      Object.values(initialServices).forEach((svc) => {
        if (svc.serviceRateId) assignedRateIds.add(svc.serviceRateId);
      });

      serviceRates.forEach((sr: any) => {
        if (assignedRateIds.has(sr.id)) return;

        for (const svc of serviceConfig[studioType]) {
          const formKey = svc.key;
          if (initialServices[formKey]?.serviceRateId) continue;
          const fieldService = findServiceFieldForKey(serviceFields, formKey);
          if (fieldService && sr.service?.id === fieldService.id) {
            if (formKey === "mix_mastering") {
              initialServices[formKey] = {
                ...initialServices[formKey],
                enabled: true,
                serviceRateId: sr.id,
              };
            } else {
              const deliverablesVal = sr.service_deliverable || sr.deliverables || [];
              const deliverables = deliverablesVal.map((d: any) => ({
                id: d.id || crypto.randomUUID(),
                heading: d.name || d.heading || "",
                description: d.description || "",
                price: String(d.price || ""),
                isEditing: false,
              }));
              initialServices[formKey] = {
                ...initialServices[formKey],
                enabled: true,
                serviceRateId: sr.id,
                fullPackageMaxDuration: String(sr.full_movie_hour || ""),
                fullPackagePrice: String(sr.full_movie_price || ""),
                deliverables,
              };
            }
            assignedRateIds.add(sr.id);
            break;
          }
        }
      });

      assignOrphanServiceRates(
        initialServices,
        serviceRates,
        studioType,
        mappedSubTypes,
        assignedRateIds,
      );

      serviceConfig[studioType].forEach((svc, index) => {
        const subTypeValue = subtypeDetailConfig[studioType][index]?.value;
        if (subTypeValue && mappedSubTypes.includes(subTypeValue)) {
          initialServices[svc.key] = {
            ...initialServices[svc.key],
            enabled: true,
          };
        }
      });

      setSubType(mappedSubTypes);
      setServices(stampServiceIds(initialServices, serviceFields, studioType));
      prevSubTypeRef.current = `${studioType}::${[...mappedSubTypes].sort().join(",")}`;
    } else {
      setForm({
        name: "",
        location: "",
        studioState: "",
        responseTime: "",
        establishedYear: "",
        about: "",
        gst: null,
      });
      setSubType([]);
      setPolicies([]);
      setFeatures([]);
      setGstSlab(null);
      setSelectedIntegrations([]);
      setPhotos([]);
      setEquipmentSections([]);
      setServices(buildServiceConfig(studioType));
      prevSubTypeRef.current = "";
    }
  }, [editingStudio, open, studioType, serviceFieldsResultCount]);

  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>(
    [],
  );
  const [layoutItems, setLayoutItems] = useState<LayoutItem[]>(
    defaultLayouts.Audio,
  );
  const [workstationItems, setWorkstationItems] = useState<WorkstationItem[]>(
    defaultWorkstations.Audio,
  );
  const [expandedService, setExpandedService] = useState<string | null>(null);
  const [equipmentSections, setEquipmentSections] = useState<DynSection[]>([]);
  const [editingSectionHeader, setEditingSectionHeader] = useState<
    string | null
  >(null);
  const [editingFieldMap, setEditingFieldMap] = useState<
    Record<string, boolean>
  >({});
  const [newFieldSectionId, setNewFieldSectionId] = useState<string | null>(
    null,
  );
  const [services, setServices] =
    useState<Record<string, ServicePricing>>(() => buildServiceConfig(studioType));
  const [showPreview, setShowPreview] = useState(true);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [activeSection, setActiveSection] = useState("details");

  const currentTab =
    activeSection === "type" ||
    !["details", "layout", "pricing", "gst", "policies"].includes(activeSection)
      ? "details"
      : activeSection;

  const scrollToSection = (id: string) => {
    if (id === "type") {
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setActiveSection(id);
    setTimeout(() => {
      if (!scrollRef.current) return;
      const container = scrollRef.current;
      const el = container.querySelector(
        `[id="section-${id}"]`,
      ) as HTMLElement | null;
      if (el) {
        const elTop = el.offsetTop - container.offsetTop;
        container.scrollTo({ top: elTop - 8, behavior: "smooth" });
      }
    }, 50);
  };
  useEffect(() => {
    if (editingStudio) return;

    const key = `${studioType}::${[...subType].sort().join(",")}`;
    if (key !== prevSubTypeRef.current) {
      prevSubTypeRef.current = key;
      setEquipmentSections(buildSectionsFromConfig(studioType, subType));
      setEditingSectionHeader(null);
      setEditingFieldMap({});
      setNewFieldSectionId(null);
    }
  }, [studioType, subType, editingStudio]);

  const handleSave = () => {
    onSave({
      studioType: data?.data?.results?.filter((item: any) =>
        item?.name?.includes(studioType),
      )?.[0]?.id,
      subType,
      name: form?.name,
      location: form?.location,
      studioState: form?.studioState,
      about: form?.about,
      features,
      responseTime: form?.responseTime,
      establishedYear: form?.establishedYear,
      photos,
      selectedIntegrations,
      layoutItems,
      workstationItems,
      equipmentSections,
      services: stampServiceIds(services, serviceFields, studioType),
      policies,
      gst: gstSlab,
      serviceFields,
    });
  };

  if (!open) return null;

  return (
    <Modal onClose={onClose}>
      {/* Modal Panel */}
      <div
        className={cn(
          "relative z-10 w-full bg-white shadow-2xl flex flex-col animate-in zoom-in-95 fade-in duration-200 rounded-2xl",
          showPreview ? "max-w-[1400px] h-[92vh]" : "max-w-[920px] h-[90vh]",
        )}
        style={{ transition: "max-width 0.4s ease" }}
      >
        {/* ── Header ─── */}
        <div className="shrink-0 border-b border-zinc-200 bg-white px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">
              Add New Studio
            </h2>
            <p className="text-[12px] text-zinc-500 mt-0.5">
              Complete all sections to list your studio
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={showPreview ? "default" : "outline"}
              size="sm"
              className={cn(
                "h-8 text-[12px] gap-1.5",
                showPreview && "bg-[#007FFF] hover:bg-[#0066CC]",
              )}
              onClick={() => setShowPreview((p) => !p)}
            >
              {showPreview ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              {showPreview ? "Hide Preview" : "Live Preview"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-[12px] gap-1.5"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-8 text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#0066CC]"
              disabled={!form?.name || !form?.location || !form?.studioState}
              onClick={handleSave}
            >
              <Save className="h-3.5 w-3.5" />
              Save Studio
            </Button>
          </div>
        </div>

        {/* ── Body (Nav + Content + Preview) ─── */}
        <div className="flex-1 flex overflow-hidden rounded-b-2xl">
          {/* Left Nav */}
          <nav
            className="w-[160px] shrink-0 border-r border-zinc-100 bg-zinc-50/50 py-4 px-2 overflow-y-auto"
            style={{ overscrollBehavior: "contain" }}
          >
            <div className="space-y-0.5">
              {sectionNav.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={cn(
                      "flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-[12px] transition-all duration-150",
                      isActive
                        ? "bg-[#007FFF]/10 text-[#007FFF] font-medium"
                        : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        isActive ? "text-[#007FFF]" : "text-zinc-400",
                      )}
                    />
                    {section.label}
                  </button>
                );
              })}
            </div>

            {/* Progress indicator */}
            <Separator className="my-4" />
            <div className="px-3">
              <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-2">
                Completion
              </p>
              <div className="space-y-1.5">
                {[
                  { label: "Type", done: subType.length > 0 },
                  {
                    label: "Details",
                    done:
                      !!form?.name && !!form?.location && !!form?.studioState,
                  },
                  { label: "Gallery", done: photos.length > 0 },
                  {
                    label: "Pricing",
                    done: Object.values(services).some((s) => s.enabled),
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        item.done ? "bg-emerald-500" : "bg-zinc-300",
                      )}
                    />
                    <span
                      className={cn(
                        "text-[12px]",
                        item.done ? "text-emerald-600" : "text-zinc-400",
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </nav>
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto flex flex-col"
            style={{ overscrollBehavior: "contain" }}
          >
            <TypeCards
              studioType={studioType}
              setStudioType={setStudioType}
              subType={subType}
              setSubType={setSubType}
              setSelectedIntegrations={setSelectedIntegrations}
              setLayoutItems={setLayoutItems}
              setWorkstationItems={setWorkstationItems}
              setExpandedService={setExpandedService}
              setEquipmentSections={setEquipmentSections}
              setEditingSectionHeader={setEditingSectionHeader}
              setEditingFieldMap={setEditingFieldMap}
              setNewFieldSectionId={setNewFieldSectionId}
              setServices={setServices}
              data={data}
              serviceFields={serviceFields}
            />
            <TabBar
              setActiveSection={setActiveSection}
              currentTab={currentTab}
              scrollRef={scrollRef}
              tabs={formTabs}
            />
            <div className="m-2 p-5  rounded-xl border border-zinc-200 bg-white shadow-sm min-w-0">
              {currentTab === "details" && (
                <BasicInfo
                  currentTab={currentTab}
                  form={form}
                  setForm={setForm}
                  featureInput={featureInput}
                  setFeatureInput={setFeatureInput}
                  features={features}
                  setFeatures={setFeatures}
                  selectedIntegrations={selectedIntegrations}
                  photos={photos}
                  setPhotos={setPhotos}
                  studioType={studioType}
                  setSelectedIntegrations={setSelectedIntegrations}
                />
              )}
              {currentTab === "layout" && (
                <LayoutAndEquipment
                  currentTab={currentTab}
                  subType={subType}
                  equipmentSections={equipmentSections}
                  editingSectionHeader={editingSectionHeader}
                  setEquipmentSections={setEquipmentSections}
                  newFieldSectionId={newFieldSectionId}
                  setNewFieldSectionId={setNewFieldSectionId}
                  newFieldLabel={newFieldLabel}
                  setNewFieldLabel={setNewFieldLabel}
                  newFieldValue={newFieldValue}
                  setNewFieldValue={setNewFieldValue}
                  setEditingSectionHeader={setEditingSectionHeader}
                  editingFieldMap={editingFieldMap}
                  setEditingFieldMap={setEditingFieldMap}
                />
              )}
              {currentTab === "pricing" && (
                <ServicesAndPayment
                  currentTab={currentTab}
                  studioType={studioType}
                  services={services}
                  expandedService={expandedService}
                  setExpandedService={setExpandedService}
                  setServices={setServices}
                  serviceFields={serviceFields}
                  subType={subType}
                />
              )}
              {currentTab === "gst" && (
                <GstTab gstSlab={gstSlab} setGstSlab={setGstSlab} />
              )}
              {currentTab === "policies" && (
                <StudioPolicies setPolicies={setPolicies} policies={policies} />
              )}
            </div>
          </div>
          {showPreview && (
            <LivePreviewPanel
              photos={photos}
              name={form?.name}
              responseTime={form?.responseTime}
              establishedYear={form?.establishedYear}
              subType={subType}
              studioType={studioType}
              studioState={form?.studioState}
              about={form?.about}
              selectedIntegrations={selectedIntegrations}
              features={features}
              equipmentSections={equipmentSections}
              policies={policies}
              previewMode={previewMode}
              setPreviewMode={setPreviewMode}
              location={form?.location}
              services={services}
            />
          )}
        </div>
      </div>
    </Modal>
  );
};
