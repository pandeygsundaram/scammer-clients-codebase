// lib/utils/printMasterTransformers.ts
import type {
  PosterDetailsRequest,
  AdFormat,
  PriceRule,
  Discount,
  AdDimension,
  GarmentColor,
} from '../api/printMaster';

// ============================================
// POSTER/FLEX TRANSFORMERS
// ============================================

export interface PosterUIState {
  formats: Array<{
    id: string;
    name: string;
    widthFt: number;
    widthIn: number;
    heightFt: number;
    heightIn: number;
    images?: File[];
  }>;
  materials: Array<{
    id: string;
    name: string;
    price: number;
  }>;
  finishes: Array<{
    id: string;
    name: string;
    extraCost: number;
  }>;
  discounts: Array<{
    id: string;
    minQty: number;
    maxQty: number;
    discount: number;
  }>;
  deliveryOptions: Array<{
    id: string;
    name: string;
    surcharge: number;
    enabled: boolean;
  }>;
  gstRate: number;
  minQuantity: number;
}

export function transformPosterUIToAPI(
  uiState: PosterUIState,
  type: 'poster' | 'flex'
): PosterDetailsRequest {
  // Transform formats
  const ad_format: AdFormat[] = uiState.formats.map((format) => ({
    name: format.name,
    width: format.widthFt,
    height: format.heightFt,
    images: format.images || [],
  }));

  // Transform materials to price rules
  const materialRules: PriceRule[] = uiState.materials.map((material) => ({
    rule_type: 'material',
    name: material.name,
    price_multiplier: material.price,
  }));

  // Transform finishes to addon price rules
  const addonRules: PriceRule[] = uiState.finishes.map((finish) => ({
    rule_type: 'addon',
    name: finish.name,
    price_multiplier: finish.extraCost,
  }));

  // Transform delivery options to price rules
  const deliveryRules: PriceRule[] = uiState.deliveryOptions
    .filter((option) => option.enabled)
    .map((option) => ({
      rule_type: 'delivery',
      name: option.name,
      price_multiplier: option.surcharge,
    }));

  // Combine all price rules
  const price_rule: PriceRule[] = [...materialRules, ...addonRules, ...deliveryRules];

  // Transform discounts
  const discount: Discount[] = uiState.discounts.map((disc) => ({
    quantity: disc.minQty,
    price_multiplier: disc.discount,
  }));

  return {
    type,
    ad_format,
    price_rule,
    discount,
    tax: uiState.gstRate,
    min_quantity: uiState.minQuantity,
  };
}

// ============================================
// STANDEE TRANSFORMERS
// ============================================

export interface StandeeUIState {
  variants: Array<{
    id: string;
    name: string;
    subtitle: string;
    baseCost: number;
    enabled: boolean;
  }>;
  dimensions: Array<{
    id: string;
    displayName: string;
    width: number;
    height: number;
  }>;
  materials: Array<{
    id: string;
    name: string;
    price: number;
  }>;
  finishes: Array<{
    id: string;
    name: string;
    extraCost: number;
  }>;
  discounts: Array<{
    id: string;
    minQty: number;
    maxQty: number;
    discount: number;
  }>;
  gstRate: number;
  minQuantity: number;
}

export function transformStandeeUIToAPI(uiState: StandeeUIState): PosterDetailsRequest {
  // Transform variants to ad_format
  const ad_format: AdFormat[] = uiState.variants
    .filter((v) => v.enabled)
    .map((variant) => ({
      name: variant.name,
      base_cost: variant.baseCost,
      description: variant.subtitle,
      // Materials specific to this variant
      material: uiState.materials.map((mat) => ({
        rule_type: 'material' as const,
        name: mat.name,
        price_multiplier: mat.price,
      })),
    }));

  // Transform finishes to addon price rules
  const price_rule: PriceRule[] = uiState.finishes.map((finish) => ({
    rule_type: 'addon',
    name: finish.name,
    price_multiplier: finish.extraCost,
  }));

  // Transform dimensions
  const ad_dimension: AdDimension[] = uiState.dimensions.map((dim) => ({
    name: dim.displayName,
    width: dim.width,
    height: dim.height,
  }));

  // Transform discounts
  const discount: Discount[] = uiState.discounts.map((disc) => ({
    quantity: disc.minQty,
    price_multiplier: disc.discount,
  }));

  return {
    type: 'standee',
    ad_format,
    price_rule,
    ad_dimension,
    discount,
    tax: uiState.gstRate,
    min_quantity: uiState.minQuantity,
  };
}

// ============================================
// MERCH TRANSFORMERS
// ============================================

export interface MerchClothingUIState {
  category: 'clothing';
  variants: Array<{
    id: string;
    name: string;
    subtitle: string;
    price: number;
    enabled: boolean;
    fabrics: Array<{
      id: string;
      name: string;
      price: number;
    }>;
    sizes: Array<{
      id: string;
      size: string;
      priceAddition: number;
    }>;
  }>;
  garmentColors: Array<{
    id: string;
    name: string;
    hexCode: string;
  }>;
  printingPositions: Array<{
    id: string;
    name: string;
    price: number;
  }>;
  printColors: Array<{
    id: string;
    name: string;
    priceAddition: number;
  }>;
  addons: Array<{
    id: string;
    name: string;
    extraCost: number;
  }>;
  discounts: Array<{
    id: string;
    minQty: number;
    maxQty: number;
    discount: number;
  }>;
  gstRate: number;
  minQuantity: number;
}

export function transformMerchClothingUIToAPI(
  uiState: MerchClothingUIState
): PosterDetailsRequest {
  // Transform variants to ad_format with materials and sizes
  const ad_format: AdFormat[] = uiState.variants
    .filter((v) => v.enabled)
    .map((variant) => ({
      name: variant.name,
      base_cost: variant.price,
      description: variant.subtitle,
      material: variant.fabrics.map((fabric) => ({
        rule_type: 'material' as const,
        name: fabric.name,
        price_multiplier: fabric.price,
      })),
      size: variant.sizes.map((size) => ({
        rule_type: 'size' as const,
        name: size.size,
        price_multiplier: size.priceAddition,
      })),
    }));

  // Transform printing positions
  const positionRules: PriceRule[] = uiState.printingPositions.map((pos) => ({
    rule_type: 'position',
    name: pos.name,
    price_multiplier: pos.price,
  }));

  // Transform print colors
  const printColorRules: PriceRule[] = uiState.printColors.map((color) => ({
    rule_type: 'print_color',
    name: color.name,
    price_multiplier: color.priceAddition,
  }));

  // Transform addons
  const addonRules: PriceRule[] = uiState.addons.map((addon) => ({
    rule_type: 'addon',
    name: addon.name,
    price_multiplier: addon.extraCost,
  }));

  const price_rule: PriceRule[] = [...positionRules, ...printColorRules, ...addonRules];

  // Transform garment colors
  const garment_color: GarmentColor[] = uiState.garmentColors.map((color) => ({
    name: color.name,
    hex_code: color.hexCode,
  }));

  // Transform discounts
  const discount: Discount[] = uiState.discounts.map((disc) => ({
    quantity: disc.minQty,
    price_multiplier: disc.discount,
  }));

  return {
    type: 'merch',
    category: 'clothing',
    ad_format,
    price_rule,
    garment_color,
    discount,
    tax: uiState.gstRate,
    min_quantity: uiState.minQuantity,
  };
}

export interface MerchAwardsUIState {
  category: 'awards';
  variants: Array<{
    id: string;
    name: string;
    subtitle: string;
    basePrice: number;
    enabled: boolean;
    materials: Array<{
      id: string;
      name: string;
      price: number;
    }>;
  }>;
  addons: Array<{
    id: string;
    name: string;
    extraCost: number;
  }>;
  discounts: Array<{
    id: string;
    minQty: number;
    maxQty: number;
    discount: number;
  }>;
  gstRate: number;
  minQuantity: number;
}

export function transformMerchAwardsUIToAPI(
  uiState: MerchAwardsUIState
): PosterDetailsRequest {
  const ad_format: AdFormat[] = uiState.variants
    .filter((v) => v.enabled)
    .map((variant) => ({
      name: variant.name,
      base_cost: variant.basePrice,
      description: variant.subtitle,
      material: variant.materials.map((mat) => ({
        rule_type: 'material' as const,
        name: mat.name,
        price_multiplier: mat.price,
      })),
    }));

  const price_rule: PriceRule[] = uiState.addons.map((addon) => ({
    rule_type: 'addon',
    name: addon.name,
    price_multiplier: addon.extraCost,
  }));

  const discount: Discount[] = uiState.discounts.map((disc) => ({
    quantity: disc.minQty,
    price_multiplier: disc.discount,
  }));

  return {
    type: 'merch',
    category: 'awards',
    ad_format,
    price_rule,
    discount,
    tax: uiState.gstRate,
    min_quantity: uiState.minQuantity,
  };
}

export interface MerchIDCardUIState {
  category: 'id-card';
  formats: Array<{
    id: string;
    name: string;
    printingMultiplier: '1x' | '2x';
    images?: File[];
  }>;
  materials: Array<{
    id: string;
    name: string;
    price: number;
  }>;
  addons: Array<{
    id: string;
    name: string;
    extraCost: number;
  }>;
  discounts: Array<{
    id: string;
    minQty: number;
    maxQty: number;
    discount: number;
  }>;
  gstRate: number;
  minQuantity: number;
}

export function transformMerchIDCardUIToAPI(
  uiState: MerchIDCardUIState
): PosterDetailsRequest {
  const ad_format: AdFormat[] = uiState.formats.map((format) => ({
    name: format.name,
    base_cost: 0, // Base cost handled differently for ID cards
    description: `Printing: ${format.printingMultiplier}`,
    images: format.images || [],
    material: uiState.materials.map((mat) => ({
      rule_type: 'material' as const,
      name: mat.name,
      price_multiplier: mat.price,
    })),
  }));

  const price_rule: PriceRule[] = uiState.addons.map((addon) => ({
    rule_type: 'addon',
    name: addon.name,
    price_multiplier: addon.extraCost,
  }));

  const discount: Discount[] = uiState.discounts.map((disc) => ({
    quantity: disc.minQty,
    price_multiplier: disc.discount,
  }));

  return {
    type: 'merch',
    category: 'id-card',
    ad_format,
    price_rule,
    discount,
    tax: uiState.gstRate,
    min_quantity: uiState.minQuantity,
  };
}

// ============================================
// API TO UI TRANSFORMERS (for fetching)
// ============================================

export function transformPosterAPIToUI(apiData: any): Partial<PosterUIState> {
  const formats = apiData.ad_format?.map((format: any) => ({
    id: format.id || Date.now().toString(),
    name: format.name,
    widthFt: format.width || 0,
    widthIn: 0,
    heightFt: format.height || 0,
    heightIn: 0,
  })) || [];

  const materials = apiData.price_rule?.material?.map((mat: any) => ({
    id: mat.id || Date.now().toString(),
    name: mat.name,
    price: parseFloat(mat.price_multiplier),
  })) || [];

  const finishes = apiData.price_rule?.addon?.map((addon: any) => ({
    id: addon.id || Date.now().toString(),
    name: addon.name,
    extraCost: parseFloat(addon.price_multiplier),
  })) || [];

  const discounts = apiData.discount?.map((disc: any) => ({
    id: disc.id || Date.now().toString(),
    minQty: disc.quantity,
    maxQty: disc.quantity,
    discount: parseFloat(disc.price_multiplier),
  })) || [];

  return {
    formats,
    materials,
    finishes,
    discounts,
    gstRate: apiData.tax || 18,
    minQuantity: apiData.min_quantity || 1,
  };
}
