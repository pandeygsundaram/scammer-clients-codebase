// lib/utils/vehicleDimensions.ts - NEW FILE

export type VehicleCode = 
  | 'auto_rickshaw'
  | 'tricycle'
  | 'mobile_van'
  | 'promotion_tablo'
  | 'cab'
  | 'bus_ac'
  | 'bus_non_ac'
  | 'metro_train'
  | 'central_rail_express';

export interface DimensionField {
  key: string;
  label: string;
  widthKey: string;
  heightKey: string;
}

export function getVehicleDimensionFields(vehicleCode: string): DimensionField[] {
  // Auto Rickshaw - hood, back, side
  if (vehicleCode === 'auto_rickshaw') {
    return [
      {
        key: 'hood',
        label: 'Hood Size',
        widthKey: 'hoodWidth',
        heightKey: 'hoodHeight',
      },
      {
        key: 'back',
        label: 'Back Size',
        widthKey: 'backWidth',
        heightKey: 'backHeight',
      },
      {
        key: 'side',
        label: 'Side Size (Each)',
        widthKey: 'sideWidth',
        heightKey: 'sideHeight',
      },
    ];
  }
  
  // Bus (AC/Non-AC) and Metro Train - back panel, side panel
  if (vehicleCode === 'bus_ac' || vehicleCode === 'bus_non_ac' || vehicleCode === 'metro_train') {
    return [
      {
        key: 'back',
        label: 'Back Panel',
        widthKey: 'backWidth',
        heightKey: 'backHeight',
      },
      {
        key: 'side',
        label: 'Side Panel (Each)',
        widthKey: 'sideWidth',
        heightKey: 'sideHeight',
      },
    ];
  }
  
  // All others - single dimension (width x height)
  return [
    {
      key: 'main',
      label: 'Full Wrap',
      widthKey: 'width',
      heightKey: 'height',
    },
  ];
}

export function calculateTotalArea(
  vehicleCode: string,
  dimensions: Record<string, { width: number; height: number; enabled: boolean }>
): number {
  let total = 0;
  
  if (vehicleCode === 'auto_rickshaw') {
    if (dimensions.hood?.enabled) {
      total += dimensions.hood.width * dimensions.hood.height;
    }
    if (dimensions.back?.enabled) {
      total += dimensions.back.width * dimensions.back.height;
    }
    if (dimensions.side?.enabled) {
      total += dimensions.side.width * dimensions.side.height * 2; // Both sides
    }
  } else if (vehicleCode === 'bus_ac' || vehicleCode === 'bus_non_ac' || vehicleCode === 'metro_train') {
    if (dimensions.back?.enabled) {
      total += dimensions.back.width * dimensions.back.height;
    }
    if (dimensions.side?.enabled) {
      total += dimensions.side.width * dimensions.side.height * 2; // Both sides
    }
  } else {
    if (dimensions.main?.enabled) {
      total += dimensions.main.width * dimensions.main.height;
    }
  }
  
  return total;
}
