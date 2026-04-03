// components/workspace/transit-media/vehicle-form/EditAdFormatModal.tsx - NEW FILE

'use client';

import React, { useState } from 'react';
import { X, Tag, DollarSign, Package, Eye, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { getVehicleDimensionFields, calculateTotalArea } from '@/lib/utils/vehicleDimensions';
import type { CreateAdFormatPayload } from '@/types/transitMedia';

interface EditAdFormatModalProps {
  vehicleCode: string;
  initialData?: CreateAdFormatPayload;
  onSave: (format: CreateAdFormatPayload) => void;
  onCancel: () => void;
}

const tabs = [
  { id: 'specifications', label: 'Specifications', icon: Tag },
  { id: 'pricing', label: 'Pricing', icon: DollarSign },
  { id: 'bulk', label: 'Bulk & Minimums', icon: Package },
];

export function EditAdFormatModal({ vehicleCode, initialData, onSave, onCancel }: EditAdFormatModalProps) {
  const [activeTab, setActiveTab] = useState('specifications');
  const dimensionFields = getVehicleDimensionFields(vehicleCode);
  
  const [formData, setFormData] = useState({
    title: initialData?.name || '',
    description: initialData?.description || '',
    adSpaceName: initialData?.display_area || '',
    
    // Dimensions with enabled flags
    dimensions: {
      hood: { width: 3, height: 2, enabled: false },
      back: { width: 2.5, height: 2, enabled: true },
      side: { width: 4, height: 2, enabled: true },
      main: { width: 12, height: 6, enabled: true },
    },
    
    // Vehicle details
    vehicleDetails: [
      { id: '1', label: 'Material', value: 'Premium Vinyl' },
      { id: '2', label: 'Lighting', value: 'non illuminated' },
    ],
    
    // Pricing
    costPerDay: initialData?.daily_rate || 0,
    installationEnabled: !!initialData?.installation_charge,
    installationCharge: initialData?.installation_charge || 0,
    maintenanceEnabled: !!initialData?.maintenance_charge,
    maintenanceCharge: initialData?.maintenance_charge || 0,
    gstEnabled: true,
    gstPercent: initialData?.gst_percent || 18,
    
    // Minimums
    minVehicles: initialData?.min_vehicles || 1,
    minDays: (initialData?.min_days || 30).toString(),
    
    // Discounts
    bulkDiscountsEnabled: true,
    bulkDiscountTiers: initialData?.bulk_discounts?.map((d, i) => ({
      id: i.toString(),
      minQty: d.min_qty,
      maxQty: d.max_qty,
      discount: d.discount,
    })) || [
      { id: '1', minQty: 1, maxQty: 49, discount: 0 },
      { id: '2', minQty: 50, maxQty: 99, discount: 10 },
    ],
    
    durationDiscountsEnabled: true,
    durationDiscountTiers: initialData?.duration_discounts?.map((d, i) => ({
      id: i.toString(),
      minDays: d.min_days,
      maxDays: d.max_days,
      discount: d.discount,
    })) || [
      { id: '1', minDays: 15, maxDays: 29, discount: 0 },
      { id: '2', minDays: 30, maxDays: 59, discount: 0 },
    ],
  });

  const totalArea = calculateTotalArea(vehicleCode, formData.dimensions);
  const minCampaignValue = formData.minVehicles * formData.costPerDay * parseInt(formData.minDays || '0');

  const handleSave = () => {
    const dimensions: any = {};
    
    dimensionFields.forEach(field => {
      const dim = formData.dimensions[field.key as keyof typeof formData.dimensions];
      if (dim && dim.enabled) {
        dimensions[field.key] = {
          width: dim.width,
          height: dim.height,
        };
      }
    });

    const payload: CreateAdFormatPayload = {
      name: formData.title,
      description: formData.description,
      display_area: formData.adSpaceName,
      total_area: totalArea,
      lighting: formData.vehicleDetails.find(d => d.label.toLowerCase().includes('light'))?.value || 'non-illuminated',
      dimensions: Object.keys(dimensions).length > 0 ? dimensions : undefined,
      daily_rate: formData.costPerDay,
      installation_charge: formData.installationEnabled ? formData.installationCharge : 0,
      maintenance_charge: formData.maintenanceEnabled ? formData.maintenanceCharge : 0,
      gst_percent: formData.gstEnabled ? formData.gstPercent : 18,
      min_vehicles: formData.minVehicles,
      min_days: parseInt(formData.minDays),
      bulk_discounts: formData.bulkDiscountsEnabled ? formData.bulkDiscountTiers.map(t => ({
        min_qty: t.minQty,
        max_qty: t.maxQty !== null ? t.maxQty : 999999,
        discount: t.discount,
      })) : [],
      duration_discounts: formData.durationDiscountsEnabled ? formData.durationDiscountTiers.map(t => ({
        min_days: t.minDays,
        max_days: t.maxDays !== null ? t.maxDays : 999999,
        discount: t.discount,
      })) : [],
      is_active: true,
    };
    
    onSave(payload);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Left Panel - Form */}
        <div className="p-6 border-r border-border overflow-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Edit Ad Format</h2>
              <p className="text-sm text-muted-foreground">Fill in the details and see live preview on the right</p>
            </div>
            <button onClick={onCancel} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 border-b border-border mb-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 pb-3 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium text-sm">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Form Content */}
          <ScrollArea className="h-[calc(90vh-200px)]">
            {activeTab === 'specifications' && (
              <div className="space-y-6 pr-4">
                {/* Title */}
                <div>
                  <Label>Format Public Title *</Label>
                  <Input
                    placeholder="e.g. Auto Rickshaw - Backlit 4-Side Premium"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="mt-2"
                  />
                </div>

                {/* Description */}
                <div>
                  <Label>About This Specification</Label>
                  <Textarea
                    placeholder="Describe the ad format, placement, and visibility"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="mt-2"
                    rows={3}
                  />
                </div>

                {/* Ad Space Name */}
                <div>
                  <Label>Ad Space Name</Label>
                  <Input
                    placeholder="e.g. Hood Panel, Back Panel"
                    value={formData.adSpaceName}
                    onChange={(e) => setFormData({ ...formData, adSpaceName: e.target.value })}
                    className="mt-2"
                  />
                </div>

                {/* Dimensions */}
                <div>
                  <Label className="mb-3 block">Dimensions</Label>
                  
                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                    <p className="text-sm text-muted-foreground">Total Area</p>
                    <p className="text-lg font-medium text-foreground">{totalArea.toFixed(2)} sq ft</p>
                  </div>

                  {dimensionFields.map((field, index) => {
                    const dim = formData.dimensions[field.key as keyof typeof formData.dimensions];
                    
                    return (
                      <div key={field.key} className={`py-4 ${index < dimensionFields.length - 1 ? 'border-b border-border' : ''}`}>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium uppercase text-muted-foreground">{field.label}</span>
                          <Switch
                            checked={dim.enabled}
                            onCheckedChange={(checked) => {
                              const newDims = { ...formData.dimensions };
                              (newDims[field.key as keyof typeof newDims] as any).enabled = checked;
                              setFormData({ ...formData, dimensions: newDims });
                            }}
                          />
                        </div>
                        {dim.enabled && (
                          <>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-xs text-muted-foreground">Width (feet)</Label>
                                <Input
                                  type="number"
                                  value={dim.width}
                                  onChange={(e) => {
                                    const newDims = { ...formData.dimensions };
                                    (newDims[field.key as keyof typeof newDims] as any).width = parseFloat(e.target.value) || 0;
                                    setFormData({ ...formData, dimensions: newDims });
                                  }}
                                  className="mt-1"
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">Height (feet)</Label>
                                <Input
                                  type="number"
                                  value={dim.height}
                                  onChange={(e) => {
                                    const newDims = { ...formData.dimensions };
                                    (newDims[field.key as keyof typeof newDims] as any).height = parseFloat(e.target.value) || 0;
                                    setFormData({ ...formData, dimensions: newDims });
                                  }}
                                  className="mt-1"
                                />
                              </div>
                            </div>
                            <p className="text-sm text-primary text-right mt-2">
                              = {(dim.width * dim.height).toFixed(2)} Sqft
                              {field.key === 'side' && ' each'}
                            </p>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Vehicle Details */}
                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <Label>Basic Vehicle Details</Label>
                    <Button variant="outline" size="sm">
                      Load Defaults
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {formData.vehicleDetails.map((detail) => (
                      <div key={detail.id} className="flex items-center gap-3">
                        <Input
                          placeholder="Label"
                          value={detail.label}
                          onChange={(e) => {
                            const newDetails = formData.vehicleDetails.map(d =>
                              d.id === detail.id ? { ...d, label: e.target.value } : d
                            );
                            setFormData({ ...formData, vehicleDetails: newDetails });
                          }}
                          className="flex-1"
                        />
                        <Input
                          placeholder="Value"
                          value={detail.value}
                          onChange={(e) => {
                            const newDetails = formData.vehicleDetails.map(d =>
                              d.id === detail.id ? { ...d, value: e.target.value } : d
                            );
                            setFormData({ ...formData, vehicleDetails: newDetails });
                          }}
                          className="flex-1"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const newDetails = formData.vehicleDetails.filter(d => d.id !== detail.id);
                            setFormData({ ...formData, vehicleDetails: newDetails });
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newDetails = [
                          ...formData.vehicleDetails,
                          { id: Date.now().toString(), label: '', value: '' },
                        ];
                        setFormData({ ...formData, vehicleDetails: newDetails });
                      }}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Detail
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'pricing' && (
              <div className="space-y-6 pr-4">
                {/* Cost Per Day */}
                <div>
                  <Label>Cost Per Vehicle Per Day (₹)</Label>
                  <Input
                    type="number"
                    value={formData.costPerDay}
                    onChange={(e) => setFormData({ ...formData, costPerDay: parseFloat(e.target.value) || 0 })}
                    className="mt-2"
                  />
                </div>

                {/* Installation */}
                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label>Installation Charge</Label>
                    <Switch
                      checked={formData.installationEnabled}
                      onCheckedChange={(checked) => setFormData({ ...formData, installationEnabled: checked })}
                    />
                  </div>
                  {formData.installationEnabled && (
                    <Input
                      type="number"
                      placeholder="Enter installation charge"
                      value={formData.installationCharge}
                      onChange={(e) => setFormData({ ...formData, installationCharge: parseFloat(e.target.value) || 0 })}
                    />
                  )}
                </div>

                {/* Maintenance */}
                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label>Maintenance Charge Per Day</Label>
                    <Switch
                      checked={formData.maintenanceEnabled}
                      onCheckedChange={(checked) => setFormData({ ...formData, maintenanceEnabled: checked })}
                    />
                  </div>
                  {formData.maintenanceEnabled && (
                    <Input
                      type="number"
                      placeholder="Enter maintenance charge"
                      value={formData.maintenanceCharge}
                      onChange={(e) => setFormData({ ...formData, maintenanceCharge: parseFloat(e.target.value) || 0 })}
                    />
                  )}
                </div>

                {/* GST */}
                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label>GST (%)</Label>
                    <Switch
                      checked={formData.gstEnabled}
                      onCheckedChange={(checked) => setFormData({ ...formData, gstEnabled: checked })}
                    />
                  </div>
                  {formData.gstEnabled && (
                    <Input
                      type="number"
                      value={formData.gstPercent}
                      onChange={(e) => setFormData({ ...formData, gstPercent: parseFloat(e.target.value) || 0 })}
                    />
                  )}
                </div>

                {/* Minimum Order */}
                <div>
                  <Label className="mb-3 block">Minimum Order Requirements</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Min Vehicles</Label>
                      <Select
                        value={formData.minVehicles.toString()}
                        onValueChange={(v) => setFormData({ ...formData, minVehicles: parseInt(v) })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 5, 10, 20, 50, 100].map((n) => (
                            <SelectItem key={n} value={n.toString()}>{n} vehicles</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Min Days</Label>
                      <Select
                        value={formData.minDays}
                        onValueChange={(v) => setFormData({ ...formData, minDays: v })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {['15', '30', '60', '90'].map((d) => (
                            <SelectItem key={d} value={d}>{d} days</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-success/10 rounded-lg">
                    <p className="text-sm text-success">
                      Min Campaign Value: ₹{minCampaignValue.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'bulk' && (
              <div className="space-y-6 pr-4">
                {/* Bulk Discounts */}
                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-medium text-foreground">Bulk Quantity Discounts</h3>
                      <p className="text-sm text-muted-foreground">Tiered discounts based on vehicle quantity</p>
                    </div>
                    <Switch
                      checked={formData.bulkDiscountsEnabled}
                      onCheckedChange={(checked) => setFormData({ ...formData, bulkDiscountsEnabled: checked })}
                    />
                  </div>

                  {formData.bulkDiscountsEnabled && (
                    <div className="space-y-3">
                      {formData.bulkDiscountTiers.map((tier, index) => (
                        <div key={tier.id} className="flex items-center gap-3">
                          <div className="flex-1 grid grid-cols-3 gap-2">
                            <Input
                              type="number"
                              value={tier.minQty}
                              onChange={(e) => {
                                const newTiers = [...formData.bulkDiscountTiers];
                                newTiers[index].minQty = parseInt(e.target.value) || 0;
                                setFormData({ ...formData, bulkDiscountTiers: newTiers });
                              }}
                              placeholder="Min"
                            />
                            <Input
                              type="number"
                              value={tier.maxQty || ''}
                              onChange={(e) => {
                                const newTiers = [...formData.bulkDiscountTiers];
                                newTiers[index].maxQty = e.target.value ? parseInt(e.target.value) : null;
                                setFormData({ ...formData, bulkDiscountTiers: newTiers });
                              }}
                              placeholder="Max"
                            />
                            <Input
                              type="number"
                              value={tier.discount}
                              onChange={(e) => {
                                const newTiers = [...formData.bulkDiscountTiers];
                                newTiers[index].discount = parseInt(e.target.value) || 0;
                                setFormData({ ...formData, bulkDiscountTiers: newTiers });
                              }}
                              placeholder="Discount %"
                            />
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                bulkDiscountTiers: formData.bulkDiscountTiers.filter((t) => t.id !== tier.id),
                              });
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const lastTier = formData.bulkDiscountTiers[formData.bulkDiscountTiers.length - 1];
                          setFormData({
                            ...formData,
                            bulkDiscountTiers: [
                              ...formData.bulkDiscountTiers,
                              { id: Date.now().toString(), minQty: (lastTier?.maxQty || 0) + 1, maxQty: null, discount: 0 },
                            ],
                          });
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Tier
                      </Button>
                    </div>
                  )}
                </div>

                {/* Duration Discounts - Similar structure */}
                {/* ... (similar to bulk discounts) ... */}

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                  <Button variant="ghost" onClick={onCancel}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave} className="bg-primary text-primary-foreground">
                    Update Format
                  </Button>
                </div>
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Right Panel - Live Preview */}
        <div className="p-6 bg-muted/30 overflow-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Eye className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Live Preview</h3>
                <p className="text-xs text-muted-foreground">Updates in real-time</p>
              </div>
            </div>
            <Badge variant="outline" className="bg-success/10 text-success border-success/30">
              <span className="w-2 h-2 bg-success rounded-full mr-2"></span>
              Editing
            </Badge>
          </div>

          <div className="bg-background rounded-lg border-2 border-primary/50 p-6 space-y-6">
            {/* Preview content - similar to your Figma design */}
            <div>
              <div className="flex items-center gap-2 text-sm text-primary mb-3">
                <Eye className="w-4 h-4" />
                Live Preview - Updates in real-time
              </div>
              
              <h3 className="text-xl font-semibold text-foreground mb-4">
                {formData.title || 'Untitled Format'}
              </h3>

              {formData.description && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-muted-foreground mb-2">About This Specification</p>
                  <p className="text-foreground">{formData.description}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase mb-2">📏 Detailed Specifications</p>
                  <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Ad Space:</span>
                      <span className="font-medium text-foreground">{formData.adSpaceName || 'Not specified'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Area:</span>
                      <span className="font-medium text-primary">{totalArea.toFixed(2)} sq ft</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground uppercase mb-2">💰 Base Pricing</p>
                  <div className="bg-muted/50 rounded-lg p-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Per Day:</p>
                      <p className="font-medium text-foreground">₹{formData.costPerDay}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Installation:</p>
                      <p className="font-medium text-foreground">
                        {formData.installationEnabled ? `₹${formData.installationCharge}` : 'Free'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">GST:</p>
                      <p className="font-medium text-foreground">{formData.gstPercent}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Maintenance/Day:</p>
                      <p className="font-medium text-foreground">
                        {formData.maintenanceEnabled ? `₹${formData.maintenanceCharge}` : '₹0'}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground uppercase mb-2">⚙️ Minimum Requirements</p>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Min Quantity:</span>
                      <span className="font-medium text-orange-600">{formData.minVehicles} vehicle(s)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Min Campaign Value:</span>
                      <span className="font-medium text-orange-600">₹{minCampaignValue}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
