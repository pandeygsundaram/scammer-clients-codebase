import { EquipmentForm, EquipmentPhoto } from "../types";

export type BuildEquipmentFormDataInput = {
  form: EquipmentForm;
  fieldsData: Record<string, unknown> | null | undefined;
  serviceFieldsData: Record<string, unknown> | null | undefined;
  photos: EquipmentPhoto[];
  customGroupItems: Record<string, string[]>;
  customBrandMode?: boolean;
  customModelMode?: boolean;
  customSpecs?: Record<string, boolean>;
  editingEquipment?: any;
  categories?: any[];
};



const MAJOR_CHANGE_TO_API: Record<string, string> = {
  "Factory Calibrated": "no change",
  Replaced: "replaced",
};

function appendIf(formData: FormData, key: string, value: string | number | boolean | undefined | null) {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
}

function parseShiftHours(shift?: string): string {
  const num = (shift || "12hrs").replace(/hrs?/i, "").trim();
  return num || "12";
}

function parsePackageDays(days?: string): string {
  const match = (days || "30 days").match(/\d+/);
  return match?.[0] || "30";
}

function parsePurchaseDate(mmYyyy?: string): string | null {
  if (!mmYyyy?.trim()) return null;
  const slashMatch = mmYyyy.trim().match(/^(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const month = slashMatch[1].padStart(2, "0");
    return `${slashMatch[2]}-${month}-01`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(mmYyyy.trim())) return mmYyyy.trim();
  return null;
}

function findBrand(brands: any[], brandRef: string) {
  return brands.find((b) => b.id === brandRef || b.name === brandRef);
}

function findModel(brand: any, modelRef: string) {
  return (brand?.models || []).find((m: any) => m.id === modelRef || m.name === modelRef);
}

function findCategoryHierarchy(categories: any[], targetId: string): { rootId: string; leafId: string } | null {
  if (!targetId) return null;

  for (const cat of categories) {
    if (cat.id === targetId) {
      return { rootId: cat.id, leafId: cat.id };
    }
    if (cat.children) {
      for (const subcat of cat.children) {
        if (subcat.id === targetId) {
          return { rootId: cat.id, leafId: subcat.id };
        }
        if (subcat.children) {
          for (const subSubcat of subcat.children) {
            if (subSubcat.id === targetId) {
              return { rootId: cat.id, leafId: subSubcat.id };
            }
          }
        }
      }
    }
  }

  return null;
}

export function buildEquipmentFormData({
  form,
  fieldsData,
  serviceFieldsData,
  photos,
  customGroupItems,
  customBrandMode,
  customModelMode,
  customSpecs,
  editingEquipment,
  categories,
}: BuildEquipmentFormDataInput): FormData {
  const formData = new FormData();
  const brands = (fieldsData?.brands as any[]) || [];

  const targetId = form.subSubcategoryId || form.subcategoryId || form.categoryId;
  let finalCategory = targetId;
  let finalMainCategory = form.categoryId;

  if (categories && categories.length > 0 && targetId) {
    const resolved = findCategoryHierarchy(categories, targetId);
    if (resolved) {
      finalCategory = resolved.leafId;
      finalMainCategory = resolved.rootId;
    }
  }

  appendIf(formData, "rental_item[category]", finalCategory);
  appendIf(formData, "rental_item[main_category]", finalMainCategory);

  const mainCatObj = categories?.find((c: any) => c.id === finalMainCategory || c.id === form.categoryId);
  const mainCatCode = mainCatObj?.code || editingEquipment?.rental_item?.main_category?.code || "";
  const isGeneratorEquipment = mainCatCode === "generator";
  appendIf(formData, "rental_item[name]", form.name);
  appendIf(formData, "name", form.name);

  const isCustomBrand = !!customBrandMode;
  const isCustomModel = !!customModelMode || isCustomBrand;

  if (isCustomBrand) {
    formData.append("brand", "");
    formData.append("model", "");
  } else {
    const brand = findBrand(brands, form.brand);
    if (!brand?.id) {
      throw new Error("Please select a valid brand from the list.");
    }
    formData.append("brand", brand.id);

    if (isCustomModel) {
      formData.append("model", "");
    } else {
      const model = findModel(brand, form.model);
      if (!model?.id) {
        throw new Error("Please select a valid model from the list.");
      }
      formData.append("model", model.id);
    }
  }

  let specIndex = 0;
  const rawSpecifications = (fieldsData?.specifications as any[]) || [];
  const specifications: any[] = [];
  if (Array.isArray(rawSpecifications)) {
    rawSpecifications.forEach((group: any) => {
      if (Array.isArray(group.categories) && group.categories.length > 0) {
        group.categories.forEach((subgroup: any) => {
          const items = subgroup.items || [];
          if (Array.isArray(items)) {
            items.forEach((item: any) => {
              const specObj = item.spec_type ? {
                ...item.spec_type,
                options: item.spec_type.options || item.options
              } : item;
              specifications.push(specObj);
            });
          }
        });
      } else {
        const items = group.items || [];
        if (Array.isArray(items)) {
          items.forEach((item: any) => {
            const specObj = item.spec_type ? {
              ...item.spec_type,
              options: item.spec_type.options || item.options
            } : item;
            specifications.push(specObj);
          });
        } else {
          const specObj = group.spec_type ? {
            ...group.spec_type,
            options: group.spec_type.options || group.options
          } : group;
          specifications.push(specObj);
        }
      }
    });
  }

  const specCustomFlags = customSpecs || {};

  const rawExisting = editingEquipment?.equipment_specification || [];
  const flatExisting: any[] = [];
  if (Array.isArray(rawExisting)) {
    rawExisting.forEach((group: any) => {
      if (Array.isArray(group.categories) && group.categories.length > 0) {
        group.categories.forEach((subgroup: any) => {
          const items = subgroup.items || [];
          if (Array.isArray(items)) {
            items.forEach((item: any) => {
              flatExisting.push(item);
            });
          }
        });
      } else {
        const items = group.items || [];
        if (Array.isArray(items)) {
          items.forEach((item: any) => {
            flatExisting.push(item);
          });
        } else {
          flatExisting.push(group);
        }
      }
    });
  }

  for (const spec of specifications) {
    const selectedValue = form.specifications?.[spec.code];
    if (!selectedValue) continue;

    const isPredefined = (spec.options || []).some(
      (opt: any) => opt.value === selectedValue && opt.value !== "Custom" && opt.value !== "custom"
    );
    const isCustomSpec = specCustomFlags[spec.code] || (selectedValue !== "" && !isPredefined);

    const existingSpec = flatExisting.find(
      (es: any) => {
        const esSpecId = es.spec_type?.id || es.spec_type;
        const esSpecCode = es.spec_type?.code || es.code;
        return esSpecId === spec.id || esSpecCode === spec.code;
      }
    );

    if (isCustomSpec) {
      const isInputType = !spec.options || spec.options.length === 0;
      const customOption = (spec.options || []).find(
        (opt: any) => opt.value === "Custom" || opt.value === "custom"
      );

      if (!isInputType && !customOption?.id) continue;

      if (existingSpec?.id) {
        formData.append(`equipment_specification[${specIndex}][id]`, existingSpec.id);
      }
      formData.append(`equipment_specification[${specIndex}][spec_type]`, spec.id);
      if (customOption?.id) {
        formData.append(`equipment_specification[${specIndex}][option]`, customOption.id);
      }
      formData.append(`equipment_specification[${specIndex}][custom_value]`, selectedValue);
      formData.append(`equipment_specification[${specIndex}][is_custom]`, "True");
      specIndex += 1;
    } else {
      const option = (spec.options || []).find(
        (opt: any) => opt.value === selectedValue || opt.id === selectedValue,
      );
      if (!option?.id) continue;

      if (existingSpec?.id) {
        formData.append(`equipment_specification[${specIndex}][id]`, existingSpec.id);
      }
      formData.append(`equipment_specification[${specIndex}][spec_type]`, spec.id);
      formData.append(`equipment_specification[${specIndex}][option]`, option.id);
      specIndex += 1;
    }
  }

  let kitGroupIndex = 0;
  const kitGroups = (fieldsData?.kit as any[]) || [];
  for (const group of kitGroups) {
    const entries: { itemId?: string; customName?: string }[] = [];

    for (const item of group.items || []) {
      if (form.kitIds?.includes(item.id)) {
        entries.push({ itemId: item.id });
      }
    }

    for (const customName of customGroupItems[group.id] || []) {
      if (customName.trim()) {
        entries.push({ customName: customName.trim() });
      }
    }

    if (entries.length === 0) continue;

    const existingGroup = (editingEquipment?.kit_groups || []).find(
      (eg: any) => {
        const egGroupId = typeof eg.group === "object" ? eg.group?.id : eg.group;
        return egGroupId === group.id || eg.group_name?.toLowerCase() === group.name?.toLowerCase();
      }
    );

    if (existingGroup?.id) {
      formData.append(`kit_group[${kitGroupIndex}][id]`, existingGroup.id);
    }

    formData.append(`kit_group[${kitGroupIndex}][group]`, group.id);
    entries.forEach((entry, itemIndex) => {
      let existingItem: any = null;
      if (existingGroup?.items) {
        if (entry.itemId) {
          existingItem = existingGroup.items.find(
            (ei: any) => {
              const eiItemId = typeof ei.item === "object" ? ei.item?.id : ei.item;
              return eiItemId === entry.itemId;
            }
          );
        } else if (entry.customName) {
          existingItem = existingGroup.items.find(
            (ei: any) => ei.custom_name === entry.customName
          );
        }
      }

      if (existingItem?.id) {
        formData.append(`kit_group[${kitGroupIndex}][items][${itemIndex}][id]`, existingItem.id);
      }

      if (entry.itemId) {
        formData.append(`kit_group[${kitGroupIndex}][items][${itemIndex}][item]`, entry.itemId);
      } else if (entry.customName) {
        formData.append(`kit_group[${kitGroupIndex}][items][${itemIndex}][item]`, "");
        formData.append(
          `kit_group[${kitGroupIndex}][items][${itemIndex}][custom_name]`,
          entry.customName,
        );
      }
    });
    kitGroupIndex += 1;
  }

  let featureGroupIndex = 0;
  const featureGroups = (fieldsData?.features as any[]) || [];
  for (const group of featureGroups) {
    const selectedItems = (group.features || []).filter((feat: any) =>
      form.featureIds?.includes(feat.id),
    );
    if (selectedItems.length === 0) continue;

    formData.append(`feature_group[${featureGroupIndex}][feature]`, group.id);
    selectedItems.forEach((feat: any, itemIndex: number) => {
      formData.append(`feature_group[${featureGroupIndex}][item][${itemIndex}]`, feat.id);
    });
    featureGroupIndex += 1;
  }

  form.freeInclusions.forEach((inc, index) => {
    const name = typeof inc === "string" ? (inc as string) : inc.name;
    if (!name?.trim()) return;

    if (typeof inc !== "string" && inc.id) {
      formData.append(`included_item[${index}][id]`, inc.id);
    }

    formData.append(`included_item[${index}][name]`, name.trim());
    
    // If it's a FreeInclusion object and contains a custom description, append it
    if (typeof inc !== "string" && inc.description?.trim()) {
      formData.append(`included_item[${index}][description]`, inc.description.trim());
    }
    
    // If it's a FreeInclusion object and contains an image file, append it
    if (typeof inc !== "string" && inc.image) {
      formData.append(`included_item[${index}][image]`, inc.image);
    }
  });

  appendIf(formData, "condition", form.condition);
  appendIf(formData, "serial_number", form.serialNo);

  if (form.handlerOwner) {
    appendIf(formData, "owner", form.handlerOwner);
  }
  if (form.sensorChange) {
    appendIf(formData, "major_change", MAJOR_CHANGE_TO_API[form.sensorChange] || form.sensorChange);
  }

  const purchaseDate = parsePurchaseDate(form.purchaseMonthYear);
  appendIf(formData, "purchase_date", purchaseDate);
  appendIf(formData, "running_hours", form.totalRunningHours);
  appendIf(formData, "last_service_date", form.lastServiceDate);
  appendIf(formData, "note", form.serviceHistoryNotes);

  if (form.dgcaRegistrationNo) {
    appendIf(formData, "compliance[registration_number]", form.dgcaRegistrationNo);
  }
  if (form.uinNo) {
    appendIf(formData, "compliance[uin]", form.uinNo);
  }
  if (form.insuranceProviderPolicy) {
    appendIf(formData, "compliance[insurance_provider]", form.insuranceProviderPolicy);
  }

  const serviceResults = (serviceFieldsData as any)?.data?.results as any[] | undefined;
  const services = serviceResults?.filter(
    (r) =>
      r.code === "commercial_rate" ||
      r.code === "rental_rate" ||
      r.code === "rental_rate_light" ||
      r.code === "rental_rate_stabilizer" ||
      r.code === "rental_rate_lens" ||
      (typeof r.code === "string" && r.code.startsWith("rental_rate")) ||
      r.code === "with_diesel" ||
      r.code === "with_out_diesel"
  ) || [];

  let pricingIndex = 0;
  const originalPricing = editingEquipment?.equipment_pricing || [];

  for (const service of services) {
    const rateTypes = service.rate_type || [];
    const serviceCode = service.code as string;

    const isWithDieselService = serviceCode === "with_diesel";
    const isWithoutDieselService = serviceCode === "with_out_diesel" || serviceCode === "without_diesel";

    for (const rateType of rateTypes) {
      const code = rateType.code as string;
      const isDaily =
        code === "daily_rental" ||
        code === "daily_rate" ||
        code === "daily_rental_with_diesel" ||
        code === "daily_rental_without_diesel" ||
        code === "daily_rental_with_out_diesel";
      const isMovie =
        code === "movie_pkg" ||
        code === "movie_package" ||
        code === "complete_movie_package" ||
        code === "movie_package_with_diesel" ||
        code === "movie_package_without_diesel" ||
        code === "movie_package_with_out_diesel" ||
        code === "movie_package_lenss" ||
        code === "full-schedule" ||
        code === "full_schedule" ||
        (typeof code === "string" && (code.startsWith("movie_") || code.startsWith("full-"))) ||
        /movie|schedule|pkg|package/i.test(code || "") ||
        /movie|schedule|package/i.test((rateType as any).name || "");
      const isOther = !isDaily && !isMovie;

      let price = "";
      let duration = "12";

      if (code === "daily_rental_with_diesel") {
        price = form.ratePerDay_with_diesel || form.ratePerDay || "";
        duration = parseShiftHours(form.dailyRateShift_with_diesel || form.dailyRateShift || "24hrs");
      } else if (code === "daily_rental_without_diesel" || code === "daily_rental_with_out_diesel") {
        price = form.ratePerDay_with_out_diesel || "";
        duration = parseShiftHours(form.dailyRateShift_with_out_diesel || "24hrs");
      } else if (code === "movie_package_with_diesel") {
        price = form.moviePackageRate_with_diesel || form.moviePackageRate || "";
        duration = parsePackageDays(form.moviePackageDays_with_diesel || form.moviePackageDays || "45 days");
      } else if (code === "movie_package_without_diesel" || code === "movie_package_with_out_diesel") {
        price = form.moviePackageRate_with_out_diesel || "";
        duration = parsePackageDays(form.moviePackageDays_with_out_diesel || "45 days");
      } else if (isWithDieselService) {
        if (isDaily) {
          price = form.ratePerDay_with_diesel || form.ratePerDay || "";
          duration = parseShiftHours(form.dailyRateShift_with_diesel || form.dailyRateShift || "24hrs");
        } else if (isMovie) {
          price = form.moviePackageRate_with_diesel || form.moviePackageRate || "";
          duration = parsePackageDays(form.moviePackageDays_with_diesel || form.moviePackageDays || "45 days");
        }
      } else if (isWithoutDieselService) {
        if (isDaily) {
          price = form.ratePerDay_with_out_diesel || "";
          duration = parseShiftHours(form.dailyRateShift_with_out_diesel || "24hrs");
        } else if (isMovie) {
          price = form.moviePackageRate_with_out_diesel || "";
          duration = parsePackageDays(form.moviePackageDays_with_out_diesel || "45 days");
        }
      } else if (isDaily && form.ratePerDay) {
        price = form.ratePerDay;
        duration = parseShiftHours(form.dailyRateShift);
      } else if (isMovie && form.moviePackageRate) {
        price = form.moviePackageRate;
        duration = parsePackageDays(form.moviePackageDays);
      } else if (isOther && form.purchasePrice) {
        price = form.purchasePrice;
        duration = "1";
      }

      if (price) {
        const existing = originalPricing.find((p: any) => {
          const pRateTypeId = typeof p.rate_type === "object" ? p.rate_type?.id : p.rate_type;
          if (pRateTypeId && pRateTypeId === rateType.id) {
            return true;
          }
          const pService = typeof p.service === "object" ? p.service?.id : p.service;
          const pServiceCode = typeof p.service === "object" ? p.service?.code : (p.service_code || (isGeneratorEquipment ? p.rate_type?.service_code : undefined));
          const serviceMatches = !pService || pService === service.id || (pServiceCode && pServiceCode === service.code);
          const pCode = typeof p.rate_type === "object" ? p.rate_type?.code : undefined;
          return serviceMatches && pCode && pCode === code;
        });
        if (existing?.id) {
          formData.append(`pricing[${pricingIndex}][id]`, existing.id);
        }
        formData.append(`pricing[${pricingIndex}][rate_type]`, rateType.id);
        formData.append(`pricing[${pricingIndex}][service]`, service.id);
        formData.append(`pricing[${pricingIndex}][duration]`, duration);
        formData.append(`pricing[${pricingIndex}][price]`, price);
        pricingIndex += 1;
      }
    }
  }

  appendIf(formData, "num_of_operator", form.operatorCount);
  formData.append("has_operator_included", String(!!form.operatorChargesIncluded));
  if (form.ratePerOperator) {
    formData.append("rate_per_hour", form.ratePerOperator);
  }

  // Top-level kva_rating for generator equipment
  if (form.specifications?.kva_rating) {
    formData.append("kva_rating", form.specifications.kva_rating);
  }

  // Generator pricing fields matching backend API payload format (genarator_pricing[...])
  if (form.runningChargesLitres) {
    formData.append("genarator_pricing[running_charge]", form.runningChargesLitres);
    formData.append("genarator_pricing[unit]", "liter");
  }
  if (form.extraOilCharges) {
    formData.append("genarator_pricing[extra_oil_charge]", form.extraOilCharges);
  }
  if (form.travelCharges) {
    formData.append("genarator_pricing[travel_charge]", form.travelCharges);
  }
  if (form.journeyBata) {
    formData.append("genarator_pricing[journey_bata]", form.journeyBata);
  }

  (form.volumeDiscounts || []).forEach((tier, index) => {
    if (!tier.days || !tier.discount) return;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tier.id || "");
    if (tier.id && isUUID) {
      formData.append(`discount[${index}][id]`, tier.id);
    }
    formData.append(`discount[${index}][discount_percent]`, tier.discount);
    formData.append(`discount[${index}][value]`, tier.days);
  });

  if (form.gstSlab !== undefined && form.gstSlab !== null) {
    formData.append("rental_item[campaign_tax]", form.gstSlab);
  }

  (form.policies || []).forEach((p: any, index: number) => {
    const title = typeof p === "string" ? p : p.heading || p.title || "";
    const description = typeof p === "string" ? "" : p.details || p.description || "";
    if (title.trim()) {
      formData.append(`policy[${index}][title]`, title.trim());
      formData.append(`policy[${index}][description]`, description.trim());
    }
  });

  let imageIndex = 0;
  let existingImageIndex = 0;
  for (const photo of photos) {
    if (photo.file) {
      formData.append(`images[${imageIndex}]`, photo.file);
      imageIndex += 1;
    } else if (photo.id) {
      formData.append(`existing_images[${existingImageIndex}]`, photo.id);
      existingImageIndex += 1;
    }
  }

  return formData;
}
