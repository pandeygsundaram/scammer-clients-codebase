// components/workspace/transit-media/vehicle-form/Step2AdFormats.tsx - FIXED

'use client';

import React, { useState } from 'react';
import { Plus, Sparkles, Eye, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AddAdFormatInline, NewAdFormatData } from './AddAdFormatInline';
import { useToast } from '@/hooks/use-toast';
import type { CreateAdFormatPayload } from '@/types/transitMedia';

interface Step2AdFormatsProps {
  addedFormats: CreateAdFormatPayload[];
  onAddFormat: (format: CreateAdFormatPayload) => void;
  onRemoveFormat: (index: number) => void;
}

export function Step2AdFormats({
  addedFormats,
  onAddFormat,
  onRemoveFormat,
}: Step2AdFormatsProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();

  const handleSaveFormat = (data: NewAdFormatData) => {
    const totalArea = 
      (data.hoodEnabled ? data.hoodWidth * data.hoodHeight : 0) +
      (data.backEnabled ? data.backWidth * data.backHeight : 0) +
      (data.sideEnabled ? data.sideWidth * data.sideHeight * 2 : 0);

    const dimensions: any = {};
    if (data.hoodEnabled) {
      dimensions.hood = { width: data.hoodWidth, height: data.hoodHeight };
    }
    if (data.backEnabled) {
      dimensions.back = { width: data.backWidth, height: data.backHeight };
    }
    if (data.sideEnabled) {
      dimensions.side = { width: data.sideWidth, height: data.sideHeight };
    }

    // Transform bulk discounts from camelCase to snake_case
    const transformBulkDiscounts = data.bulkDiscountsEnabled && data.bulkDiscountTiers
      ? data.bulkDiscountTiers.map(tier => ({
          min_qty: tier.minQty,
          max_qty: tier.maxQty,
          discount: tier.discount,
        }))
      : undefined;

    // Transform duration discounts from camelCase to snake_case
    const transformDurationDiscounts = data.durationDiscountsEnabled && data.durationDiscountTiers
      ? data.durationDiscountTiers.map(tier => ({
          min_days: tier.minDays,
          max_days: tier.maxDays,
          discount: tier.discount,
        }))
      : undefined;

    const newFormat: CreateAdFormatPayload = {
      name: data.title || 'Custom Format',
      description: data.description,
      display_area: data.adSpaceName || 'Custom',
      total_area: totalArea,
      lighting: data.vehicleDetails.find(d => d.label.toLowerCase().includes('light'))?.value || 'non-illuminated',
      dimensions: Object.keys(dimensions).length > 0 ? dimensions : undefined,
      daily_rate: data.costPerDay,
      installation_charge: data.installationEnabled ? data.installationCharge : undefined,
      maintenance_charge: data.maintenanceEnabled ? data.maintenanceCharge : undefined,
      gst_percent: data.gstEnabled ? data.gstPercent : undefined,
      min_vehicles: data.minVehicles,
      min_days: parseInt(data.minDays),
      bulk_discounts: transformBulkDiscounts,
      duration_discounts: transformDurationDiscounts,
      is_active: true,
    };
    
    onAddFormat(newFormat);
    setShowAddForm(false);
    
    toast({
      title: 'Format Added Successfully',
      description: `${data.title || 'New format'} has been added to your vehicle.`,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {!showAddForm && (
        <div className="space-y-6">
          {/* Header */}
          <div className="form-section">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Ad Formats & Pricing</h2>
                <p className="text-muted-foreground text-sm">Configure advertising formats for your vehicle</p>
              </div>
              <Button 
                size="sm" 
                className="bg-primary text-primary-foreground hover:bg-primary-hover"
                onClick={() => setShowAddForm(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Format
              </Button>
            </div>

            {/* Added Formats List */}
            <ScrollArea className="h-[500px] pr-4">
              {addedFormats.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-border rounded-lg">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Sparkles className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground font-medium">No formats added yet</p>
                  <p className="text-sm text-muted-foreground mb-4">Create ad formats to enable bookings</p>
                  <Button onClick={() => setShowAddForm(true)} variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Format
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {addedFormats.map((format, index) => (
                    <div key={index} className="p-4 border border-border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-foreground">{format.name}</h3>
                          {format.description && (
                            <p className="text-sm text-muted-foreground mt-1">{format.description}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onRemoveFormat(index)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Display Area</p>
                          <p className="text-foreground">{format.display_area}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Total Area</p>
                          <p className="text-foreground flex items-center gap-1">
                            <span className="text-primary">⬡</span> {format.total_area.toFixed(2)} sq ft
                          </p>
                        </div>
                      </div>

                      {format.dimensions && (
                        <div className="mb-3">
                          <p className="text-muted-foreground text-xs uppercase mb-1">Dimensions</p>
                          <div className="text-foreground text-sm">
                            {format.dimensions.hood && (
                              <p>Hood: <span className="text-primary">{format.dimensions.hood.width}&apos; x {format.dimensions.hood.height}&apos;</span></p>
                            )}
                            {format.dimensions.back && (
                              <p>Back: <span className="text-primary">{format.dimensions.back.width}&apos; x {format.dimensions.back.height}&apos;</span></p>
                            )}
                            {format.dimensions.side && (
                              <p>Side: <span className="text-primary">{format.dimensions.side.width}&apos; x {format.dimensions.side.height}&apos;</span> (each)</p>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Daily Rate</p>
                          <p className="text-foreground font-medium">₹{format.daily_rate} /day</p>
                        </div>
                        <div className="text-right">
                          <p className="text-muted-foreground text-xs uppercase">Minimum Order</p>
                          <p className="text-foreground text-sm">{format.min_vehicles} vehicles × {format.min_days} days</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      )}

      {/* Add New Ad Format Inline Section */}
      {showAddForm && (
        <AddAdFormatInline
          onCancel={() => setShowAddForm(false)}
          onSave={handleSaveFormat}
        />
      )}
    </div>
  );
}