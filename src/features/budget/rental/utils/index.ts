export const calculateCommercials = (
  billingMode: string,
  serviceType: string,
  quantity: number,
  details: any,
  bundleItems: any,
  fullSuiteMixType: "5.1" | "7.1" | "atmos",
  isAudio: boolean,
  isPost: boolean,
  isVFX: boolean,
  outputFormats: string[],
  addOnlineConform: boolean,
  applyTDS: boolean,
  discountAmount: number,
  productDetails?: any,
) => {
  let baseCost = 0;
  let labCost = 0;

  const serviceRates = productDetails?.details?.assets_details?.service_rates;
  const hasDynamicRates = serviceRates && serviceRates.length > 0;

  if (hasDynamicRates) {
    const selectedServiceRate = serviceRates.find(
      (sr: any) => sr.service?.code === serviceType
    );

    const isBulk = billingMode === "movie_pkg" || billingMode === "bulk";
    const isFullSuite = serviceType === "full_suite";
    const applyDiscount = isBulk || isFullSuite;

    // 1. Base Cost Calculation
    if (isFullSuite) {
      if (isAudio) {
        if (bundleItems.dubbing) {
          const dubbingService = serviceRates.find(
            (sr: any) => sr.service?.code === "voice_dialogue" || sr.service?.code === "dubbing"
          );
          baseCost += parseFloat(dubbingService?.full_movie_price || "0");
        }
        if (bundleItems.sfx) {
          const sfxService = serviceRates.find(
            (sr: any) => sr.service?.code === "sound_design" || sr.service?.code === "sfx"
          );
          baseCost += parseFloat(sfxService?.full_movie_price || "0");
        }
        if (bundleItems.mixing) {
          const mixingService = serviceRates.find(
            (sr: any) => sr.service?.code === "mix_mastering" || sr.service?.code === "mixing"
          );
          baseCost += parseFloat(mixingService?.full_movie_price || "0");
        }
        if (bundleItems.songs) {
          baseCost += 150000; // Est flat fee for 5 songs
        }
      } else if (isPost) {
        if (bundleItems.editing) {
          const editingService = serviceRates.find(
            (sr: any) => sr.service?.code === "editing"
          );
          baseCost += parseFloat(editingService?.full_movie_price || "0");
        }
        if (bundleItems.di) {
          const diService = serviceRates.find(
            (sr: any) => sr.service?.code === "di" || sr.service?.code === "mix_mastering"
          );
          baseCost += parseFloat(diService?.full_movie_price || "0");
        }
      } else if (isVFX) {
        const vfxService = serviceRates.find(
          (sr: any) => sr.service?.code === "full_suite" || sr.service?.code === "vfx"
        );
        baseCost += parseFloat(vfxService?.full_movie_price || "0");
      }
    } else if (selectedServiceRate) {
      const activeRate = selectedServiceRate.rates?.find(
        (r: any) => r.rate_type?.code === billingMode
      );
      if (activeRate) {
        const price = parseFloat(activeRate.price || "0");
        let discountPercent = 0;
        if (activeRate.rate_type_discount && activeRate.rate_type_discount.length > 0) {
          const applicableDiscounts = activeRate.rate_type_discount.filter(
            (d: any) => quantity >= (d.value || 0)
          );
          if (applicableDiscounts.length > 0) {
            const sortedDiscounts = [...applicableDiscounts].sort((a: any, b: any) => (b.value || 0) - (a.value || 0));
            discountPercent = sortedDiscounts[0].discount_percent || 0;
          }
        }
        const isFixed = activeRate.rate_type?.is_fixed;
        baseCost = price * (isFixed ? 1 : quantity) * (1 - discountPercent / 100);
      }
    }

    // 2. Deliverables (Lab Charges) Calculation
    if (selectedServiceRate?.service_deliverable) {
      selectedServiceRate.service_deliverable.forEach((deliv: any) => {
        if (outputFormats.includes(deliv.id)) {
          let price = parseFloat(deliv.price || "0");
          if (applyDiscount) {
            const discountFactor = isFullSuite ? 0.5 : 0.7;
            price = Math.ceil(price * discountFactor);
          }
          labCost += price;
        }
      });
    }

    // 3. Additional Cost (Add-ons)
    let additionalCost = 0;
    if (addOnlineConform) {
      additionalCost += 20000;
    }

    const totalBeforeDiscount = baseCost + labCost + additionalCost;
    const platformFee = Math.ceil(totalBeforeDiscount * 0.03); // 3% Platform Fee
    const subTotal = Math.max(
      0,
      totalBeforeDiscount + platformFee - discountAmount,
    );
    const gst = subTotal * 0.18;
    const grossTotal = subTotal + gst;
    const tds = applyTDS ? subTotal * 0.1 : 0;
    const netPayable = grossTotal - tds;
    const advanceAmount = Math.ceil(netPayable * 0.3);

    return {
      baseCost,
      labCost,
      additionalCost,
      platformFee,
      subTotal,
      gst,
      grossTotal,
      tds,
      netPayable,
      advanceAmount,
      applyDiscount,
      isFullSuite,
      discountAmount,
    };
  }

  const isBulk = billingMode === "movie_pkg";
  const isFullSuite = serviceType === "full_suite";
  const applyDiscount = isBulk || isFullSuite; // Discount for Bulk or Full Suite

  if (isAudio) {
    if (serviceType === "full_suite") {
      // Bundle Calculation
      if (bundleItems.dubbing)
        baseCost += details.pricing.dubbing_movie_pkg || 0;
      if (bundleItems.sfx) baseCost += details.pricing.sfx_movie || 0;
      if (bundleItems.mixing) {
        if (fullSuiteMixType === "5.1")
          baseCost += details.pricing.mix_51_movie || 0;
        else if (fullSuiteMixType === "7.1")
          baseCost += details.pricing.mix_71_movie || 0;
        else baseCost += details.pricing.mix_atmos_movie || 0;
      }
      if (bundleItems.songs) baseCost += 150000; // Est flat fee for 5 songs
    } else if (serviceType === "dubbing") {
      if (billingMode === "hourly")
        baseCost = (details.pricing.dubbing_hr || 0) * quantity;
      if (billingMode === "daily") {
        let cost = (details.pricing.dubbing_day || 0) * quantity;
        if (quantity >= 30)
          cost *= 0.75; // 25% discount
        else if (quantity >= 15)
          cost *= 0.8; // 20% discount
        else if (quantity >= 10)
          cost *= 0.85; // 15% discount
        else if (quantity >= 7)
          cost *= 0.9; // 10% discount
        else if (quantity >= 3) cost *= 0.95; // 5% discount
        baseCost = cost;
      }
      if (billingMode === "movie_pkg")
        baseCost = (details.pricing.dubbing_bulk_hr || 0) * quantity;
    } else if (serviceType === "sfx") {
      if (billingMode === "per_min")
        baseCost = (details.pricing.sfx_min || 0) * quantity;
      if (billingMode === "per_reel")
        baseCost = (details.pricing.sfx_reel || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = details.pricing.sfx_movie || 0;
    } else if (serviceType === "mixing") {
      if (billingMode === "mix_51")
        baseCost = (details.pricing.mix_51_min || 0) * quantity;
      if (billingMode === "mix_71")
        baseCost = (details.pricing.mix_71_min || 0) * quantity;
      if (billingMode === "mix_atmos")
        baseCost = (details.pricing.mix_atmos_min || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = details.pricing.mix_movie_pkg || 0;
    }
  } else if (isPost) {
    if (serviceType === "full_suite") {
      if (bundleItems.editing) baseCost += details.pricing.edit_movie || 0;
      if (bundleItems.di) baseCost += details.pricing.di_movie || 0;
    } else if (serviceType === "editing") {
      if (billingMode === "hourly")
        baseCost = (details.pricing.edit_hr || 0) * quantity;
      if (billingMode === "daily")
        baseCost = (details.pricing.edit_day || 0) * quantity;
      if (billingMode === "movie_pkg")
        baseCost = details.pricing.edit_movie || 0;
    } else if (serviceType === "di") {
      if (billingMode === "hourly")
        baseCost = (details.pricing.di_hr || 0) * quantity;
      if (billingMode === "daily")
        baseCost = (details.pricing.di_day || 0) * quantity;
      if (billingMode === "movie_pkg") baseCost = details.pricing.di_movie || 0;
    }
  } else if (isVFX) {
    if (serviceType === "full_suite") {
      baseCost = details.pricing.vfx_movie_pkg || 0;
    } else if (serviceType === "cgi") {
      if (billingMode === "per_sec")
        baseCost = (details.pricing.cgi_sec_2d || 0) * quantity;
      if (billingMode === "per_sec_3d")
        baseCost = (details.pricing.cgi_sec_3d || 0) * quantity;
      if (billingMode === "per_asset")
        baseCost = (details.pricing.cgi_asset || 0) * quantity;
    } else if (serviceType === "comp") {
      if (billingMode === "per_shot_simple")
        baseCost = (details.pricing.comp_shot_simple || 0) * quantity;
      if (billingMode === "per_shot_complex")
        baseCost = (details.pricing.comp_shot_complex || 0) * quantity;
    } else if (serviceType === "advanced") {
      if (billingMode === "vp_stage_day")
        baseCost = (details.pricing.vp_stage_day || 0) * quantity;
      if (billingMode === "mocap_day")
        baseCost = (details.pricing.mocap_day || 0) * quantity;
      if (billingMode === "sim_shot")
        baseCost = (details.pricing.sim_shot || 0) * quantity;
    }
  } else {
    if (billingMode === "shift_8")
      baseCost = (details.pricing.shift_8 || 0) * quantity;
    if (billingMode === "shift_12")
      baseCost = (details.pricing.shift_12 || 0) * quantity;
    if (billingMode === "lockout")
      baseCost = (details.pricing.lockout || 0) * quantity;
  }

  labCost = 0;
  const currentOutputs = details.pricing.service_outputs
    ? details.pricing.service_outputs[serviceType]
    : details.pricing.outputs;

  if (currentOutputs) {
    outputFormats.forEach((fmt) => {
      let price = currentOutputs[fmt] || 0;
      // Apply discount if Full Suite or Bulk Package is selected
      if (applyDiscount) {
        // 50% for Full Suite, 30% for Bulk Movie Pkg
        const discountFactor = isFullSuite ? 0.5 : 0.7;
        price = Math.ceil(price * discountFactor);
      }
      labCost += price;
    });
  }

  // Additional Services (e.g. Online Conform)
  let additionalCost = 0;
  if (addOnlineConform) {
    additionalCost += 20000;
  }

  const totalBeforeDiscount = baseCost + labCost + additionalCost;
  const platformFee = Math.ceil(totalBeforeDiscount * 0.03); // 3% Platform Fee
  const subTotal = Math.max(
    0,
    totalBeforeDiscount + platformFee - discountAmount,
  );
  const gst = subTotal * 0.18;
  const grossTotal = subTotal + gst;
  const tds = applyTDS ? subTotal * 0.1 : 0;
  const netPayable = grossTotal - tds;
  const advanceAmount = Math.ceil(netPayable * 0.3);

  return {
    baseCost,
    labCost,
    additionalCost,
    platformFee,
    subTotal,
    gst,
    grossTotal,
    tds,
    netPayable,
    advanceAmount,
    applyDiscount,
    isFullSuite,
    discountAmount,
  };
};
