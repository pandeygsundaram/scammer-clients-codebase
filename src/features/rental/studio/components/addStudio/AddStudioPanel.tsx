"use client";

import { useEffect, useRef, useState } from "react";
import {
  DynSection,
  GalleryPhoto,
  LayoutItem,
  PolicyItem,
  ServicePricing,
  StudioType,
  WorkstationItem,
} from "../../types/addStudio";
import { TypeCards } from "./TypeCards";
import {
  defaultLayouts,
  defaultPolicies,
  defaultWorkstations,
  formTabs,
  sectionNav,
} from "../../config/addStudio";
import {
  buildInitialServices,
  buildSectionsFromConfig,
} from "../../utils/addStudio";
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

  const [form, setForm] = useState({
    name: "",
    location: "",
    studioState: "",
    responseTime: "",
    establishedYear: "",
    about: "",
  });

  // Populate form with editingStudio data when editingStudio changes
  useEffect(() => {
    if (editingStudio) {
      setForm({
        name: editingStudio?.rental_item?.name || "",
        location: editingStudio?.rental_item?.city?.id || "",
        studioState: editingStudio?.rental_item?.state?.id || "",
        responseTime: editingStudio?.rental_item?.response_time || "",
        establishedYear: editingStudio?.rental_item?.established_year || "",
        about: editingStudio?.rental_item?.about || "",
      });
      setSubType(editingStudio?.rental_item?.sub_types || []);
      setPolicies(editingStudio?.rental_item?.policies || []);
      setFeatures(editingStudio?.rental_item?.features || []);
      setGstSlab(editingStudio?.rental_item?.gst_slab || null);
    } else {
      setForm({
        name: "",
        location: "",
        studioState: "",
        responseTime: "",
        establishedYear: "",
        about: "",
      });
      setSubType([]);
      setPolicies([]);
      setFeatures([]);
      setGstSlab(null);
    }
  }, [editingStudio, open]);

  console.log(form, "form");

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
    useState<Record<string, ServicePricing>>(buildInitialServices);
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
  const prevSubTypeRef = useRef<string>("");
  useEffect(() => {
    const key = `${studioType}::${[...subType].sort().join(",")}`;
    if (key !== prevSubTypeRef.current) {
      prevSubTypeRef.current = key;
      setEquipmentSections(buildSectionsFromConfig(studioType, subType));
      setEditingSectionHeader(null);
      setEditingFieldMap({});
      setNewFieldSectionId(null);
    }
  }, [studioType, subType]);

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
      services,
      policies,
      gst: gstSlab,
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
