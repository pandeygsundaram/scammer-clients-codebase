import { genId } from "../../../config/addStudio";
import {
  DeliverableItem,
  MixFormatPricing,
  ServicePricing,
  StudioType,
} from "../../../types/addStudio";
import { getServiceOptionsForFields, mergeServicesFromFields } from "../../../utils/addStudio";
import {
  ensureServicePricingStructure,
  findServiceFieldByFormKey,
  getServiceRateTypes,
  getServiceRenderMode,
  hasVolumeDiscountRateType,
  ServiceDisplayItem,
} from "../../../utils/serviceFields";
import { Dispatch, SetStateAction, useEffect, useMemo } from "react";
import { ActiveServicesSummary } from "./ActiveServicesSummary";
import { ServiceCollapsed } from "./ServiceCollapsed";
import { DisabledStatePlaceholder } from "./DisabledStatePlaceholder";
import { DeliverablesAndAddOns } from "./DeliverablesAndAddOns";
import { TotalBundleValue } from "./fullSuite/TotalBundleValue";
import { FullMoviePackage } from "./FullMoviePackage";
import { VolumeDuration } from "./VolumeDuration";
import { RateInputs } from "./RateInputs";
import { DeliverablesAndAddOnsTop } from "./DeliverablesAndAddOnsTop";
import { DynamicSuiteSections } from "./DynamicSuiteSections";
import { ServiceVariantPricing } from "./ServiceVariantPricing";

interface ServicesAndPaymentProps {
  studioType: StudioType;
  currentTab: string;
  services: Record<string, ServicePricing>;
  expandedService: string | null;
  setExpandedService: (service: string | null) => void;
  setServices: Dispatch<SetStateAction<Record<string, ServicePricing>>>;
  serviceFields: unknown;
  subType: string[];
  setSubType: (subType: string[]) => void;
}

export const ServicesAndPayment = ({
  studioType,
  currentTab,
  services,
  expandedService,
  setExpandedService,
  setServices,
  serviceFields,
  subType,
  setSubType,
}: ServicesAndPaymentProps) => {
  const serviceItems = useMemo(
    () => getServiceOptionsForFields(serviceFields, studioType),
    [serviceFields, studioType],
  );

  useEffect(() => {
    setServices((prev) => {
      const needsStructure = serviceItems.some((item: ServiceDisplayItem) => {
        const field = findServiceFieldByFormKey(serviceFields, item.formKey);
        const mode = getServiceRenderMode(field);
        const pricing = prev[item.formKey];
        if (!pricing) return false;
        if (mode === "service_variants" && !(pricing.mixFormats?.length ?? 0)) {
          return true;
        }
        if (
          mode === "suite_sections" &&
          (!(pricing.suiteSections?.length ?? 0) ||
            (pricing.suiteSections ?? []).some(
              (section) =>
                ((section.fieldConfigs?.length ?? 0) === 0 &&
                  !(section.nestedVariants?.length ?? 0)) ||
                (!section.enabled &&
                  (section.fieldConfigs?.length ?? 0) === 0 &&
                  !(section.nestedVariants?.length ?? 0)),
            ))
        ) {
          return true;
        }
        return false;
      });
      if (!needsStructure) return prev;
      return mergeServicesFromFields(prev, serviceFields, studioType);
    });
  }, [serviceFields, serviceItems, setServices, studioType]);

  const updateService = (
    key: string,
    field: keyof ServicePricing,
    value: unknown,
  ) => {
    setServices((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  /** Keep SERVICES grid (`subType`) in sync with payment toggles; drop Full Suite if any individual is off. */
  const toggleServiceEnabled = (formKey: string, enabled: boolean) => {
    const item = serviceItems.find((entry) => entry.formKey === formKey);
    if (!item) {
      updateService(formKey, "enabled", enabled);
      return;
    }

    const fullOption = serviceItems.find((entry) => entry.isFullOption);
    const individualValues = serviceItems
      .filter((entry) => !entry.isFullOption)
      .map((entry) => entry.value);

    let next: string[];
    if (item.isFullOption) {
      next = enabled ? serviceItems.map((entry) => entry.value) : [];
    } else if (enabled) {
      next = subType.includes(item.value)
        ? [...subType]
        : [...subType, item.value];
      if (
        fullOption &&
        individualValues.every((value) => next.includes(value)) &&
        !next.includes(fullOption.value)
      ) {
        next = [...next, fullOption.value];
      }
    } else {
      next = subType.filter((value) => value !== item.value);
      if (fullOption) {
        next = next.filter((value) => value !== fullOption.value);
      }
    }

    setSubType(next);
    setServices((prev) => {
      const updated = { ...prev };
      for (const option of serviceItems) {
        if (!updated[option.formKey]) continue;
        updated[option.formKey] = {
          ...updated[option.formKey],
          enabled: next.includes(option.value),
        };
      }
      return updated;
    });
  };

  const updateDeliverable = (
    serviceKey: string,
    id: string,
    field: keyof DeliverableItem,
    value: string | boolean,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: prev[serviceKey].deliverables.map((d) =>
          d.id === id ? { ...d, [field]: value } : d,
        ),
      },
    }));
  };

  const addDeliverable = (serviceKey: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: [
          ...prev[serviceKey].deliverables,
          {
            id: genId(),
            heading: "",
            description: "",
            price: "",
            isEditing: true,
          },
        ],
      },
    }));
  };

  const deleteDeliverable = (serviceKey: string, id: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: prev[serviceKey].deliverables.filter((d) => d.id !== id),
      },
    }));
  };

  const updateMixFormat = (
    serviceKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: unknown,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId ? { ...f, [field]: value } : f,
        ),
      },
    }));
  };

  return (
    <>
      {currentTab === "pricing" && (
        <section id="section-pricing">
          <div className="space-y-3">
            <ActiveServicesSummary
              serviceItems={serviceItems}
              services={services}
            />

            {serviceItems.map((item: ServiceDisplayItem) => {
              const svc = {
                key: item.formKey,
                label: item.label,
                description: item.description,
              };
              const rawPricing = services[item.formKey];
              if (!rawPricing) return null;

              const field = findServiceFieldByFormKey(serviceFields, item.formKey);
              const pricing = ensureServicePricingStructure(rawPricing, field);
              const isExpanded = expandedService === item.formKey;
              const renderMode = getServiceRenderMode(field);
              const rateTypes = getServiceRateTypes(serviceFields, item.formKey);
              const showVolumeDiscounts =
                renderMode === "plain_rates" &&
                rateTypes.length > 0 &&
                hasVolumeDiscountRateType(rateTypes);

              return (
                <div
                  key={svc.key}
                  className="rounded-xl border border-zinc-200 overflow-hidden bg-white transition-all hover:border-zinc-300"
                >
                  <ServiceCollapsed
                    isExpanded={isExpanded}
                    pricing={pricing}
                    svc={svc}
                    updateService={updateService}
                    onEnabledChange={toggleServiceEnabled}
                    setExpandedService={setExpandedService}
                  />

                  {isExpanded && (
                    <div className="bg-white">
                      {!pricing.enabled ? (
                        <DisabledStatePlaceholder />
                      ) : (
                        <div className="p-5 border-t border-zinc-100 animate-in fade-in slide-in-from-top-2 duration-200">
                          {renderMode === "suite_sections" && (
                            <div className="space-y-6">
                              <DynamicSuiteSections
                                serviceKey={svc.key}
                                pricing={pricing}
                                setServices={setServices}
                              />
                              <DeliverablesAndAddOns
                                pricing={pricing}
                                updateDeliverable={updateDeliverable}
                                addDeliverable={addDeliverable}
                                deleteDeliverable={deleteDeliverable}
                                updateService={updateService}
                                svc={svc}
                              />
                              <TotalBundleValue pricing={pricing} />
                            </div>
                          )}

                          {renderMode === "service_variants" && (
                            <ServiceVariantPricing
                              serviceKey={svc.key}
                              label={svc.label}
                              pricing={pricing}
                              rateTypes={rateTypes}
                              setServices={setServices}
                              updateMixFormat={updateMixFormat}
                              studioType={studioType}
                            />
                          )}

                          {renderMode === "plain_rates" && (
                            <>
                              <RateInputs
                                updateService={updateService}
                                pricing={pricing}
                                svc={svc}
                                rateTypes={rateTypes}
                              />

                              {showVolumeDiscounts && (
                                <VolumeDuration
                                  pricing={pricing}
                                  svc={svc}
                                  setServices={setServices}
                                />
                              )}

                              <FullMoviePackage
                                pricing={pricing}
                                updateService={updateService}
                                svc={svc}
                                studioType={studioType}
                              />

                              <DeliverablesAndAddOnsTop
                                updateDeliverable={updateDeliverable}
                                pricing={pricing}
                                svc={svc}
                                deleteDeliverable={deleteDeliverable}
                                addDeliverable={addDeliverable}
                              />
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
};
