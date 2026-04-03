'use client';

import React, { useState } from 'react';
import {
  X,
  Tag,
  DollarSign,
  Package,
  Sparkles,
  Plus,
  Trash2,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface VehicleDetail {
  id: string;
  label: string;
  value: string;
}

interface BulkDiscountTier {
  id: string;
  minQty: number;
  maxQty: number | null;
  discount: number;
}

interface DurationDiscountTier {
  id: string;
  minDays: number;
  maxDays: number | null;
  discount: number;
}

export interface NewAdFormatData {
  title: string;
  description: string;
  adSpaceName: string;
  hoodEnabled: boolean;
  hoodWidth: number;
  hoodHeight: number;
  backEnabled: boolean;
  backWidth: number;
  backHeight: number;
  sideEnabled: boolean;
  sideWidth: number;
  sideHeight: number;
  vehicleDetails: VehicleDetail[];
  referenceImages: string[];
  costPerDay: number;
  installationEnabled: boolean;
  installationCharge: number;
  maintenanceEnabled: boolean;
  maintenanceCharge: number;
  gstEnabled: boolean;
  gstPercent: number;
  minVehicles: number;
  minDaysEnabled: boolean;
  minDays: string;
  bulkDiscountsEnabled: boolean;
  bulkDiscountTiers: BulkDiscountTier[];
  durationDiscountsEnabled: boolean;
  durationDiscountTiers: DurationDiscountTier[];
}

interface AddAdFormatInlineProps {
  onCancel: () => void;
  onSave: (data: NewAdFormatData) => void;
}

const defaultBulkTiers: BulkDiscountTier[] = [
  { id: '1', minQty: 1, maxQty: 49, discount: 0 },
  { id: '2', minQty: 50, maxQty: 99, discount: 10 },
  { id: '3', minQty: 100, maxQty: 149, discount: 15 },
  { id: '4', minQty: 150, maxQty: 199, discount: 20 },
  { id: '5', minQty: 200, maxQty: 499, discount: 25 },
  { id: '6', minQty: 500, maxQty: null, discount: 30 },
];

const defaultDurationTiers: DurationDiscountTier[] = [
  { id: '1', minDays: 15, maxDays: 29, discount: 0 },
  { id: '2', minDays: 30, maxDays: 59, discount: 0 },
  { id: '3', minDays: 60, maxDays: 89, discount: 5 },
  { id: '4', minDays: 90, maxDays: 179, discount: 8 },
  { id: '5', minDays: 180, maxDays: null, discount: 12 },
];

const tabs = [
  { id: 'specifications', label: 'Specifications', icon: Tag },
  { id: 'pricing', label: 'Pricing', icon: DollarSign },
  { id: 'bulk', label: 'Bulk & Minimums', icon: Package },
];

export function AddAdFormatInline({ onCancel, onSave }: AddAdFormatInlineProps) {
  const [activeTab, setActiveTab] = useState('specifications');
  const [formData, setFormData] = useState<NewAdFormatData>({
    title: '',
    description: '',
    adSpaceName: '',
    hoodEnabled: false,
    hoodWidth: 3,
    hoodHeight: 2,
    backEnabled: true,
    backWidth: 2.5,
    backHeight: 2,
    sideEnabled: true,
    sideWidth: 4,
    sideHeight: 2,
    vehicleDetails: [
      { id: '1', label: 'Material', value: 'Premium Vinyl' },
      { id: '2', label: 'Lighting', value: 'non illuminated' },
    ],
    referenceImages: [],
    costPerDay: 0,
    installationEnabled: false,
    installationCharge: 0,
    maintenanceEnabled: false,
    maintenanceCharge: 0,
    gstEnabled: true,
    gstPercent: 18,
    minVehicles: 1,
    minDaysEnabled: true,
    minDays: '30',
    bulkDiscountsEnabled: true,
    bulkDiscountTiers: defaultBulkTiers,
    durationDiscountsEnabled: true,
    durationDiscountTiers: defaultDurationTiers,
  });

  const calculateTotalArea = () => {
    let total = 0;
    if (formData.hoodEnabled) total += formData.hoodWidth * formData.hoodHeight;
    if (formData.backEnabled) total += formData.backWidth * formData.backHeight;
    if (formData.sideEnabled) total += formData.sideWidth * formData.sideHeight * 2;
    return total;
  };

  const totalArea = calculateTotalArea();
  const minCampaignValue = formData.minVehicles * formData.costPerDay * parseInt(formData.minDays || '0');

  const handleAddDetail = () => {
    setFormData({
      ...formData,
      vehicleDetails: [
        ...formData.vehicleDetails,
        { id: Date.now().toString(), label: '', value: '' },
      ],
    });
  };

  const handleRemoveDetail = (id: string) => {
    setFormData({
      ...formData,
      vehicleDetails: formData.vehicleDetails.filter((d) => d.id !== id),
    });
  };

  const handleDetailChange = (id: string, field: 'label' | 'value', value: string) => {
    setFormData({
      ...formData,
      vehicleDetails: formData.vehicleDetails.map((d) =>
        d.id === id ? { ...d, [field]: value } : d
      ),
    });
  };

  const handleLoadDefaults = () => {
    setFormData({
      ...formData,
      vehicleDetails: [
        { id: '1', label: 'Material', value: 'Premium Vinyl' },
        { id: '2', label: 'Lighting', value: 'Non Illuminated' },
        { id: '3', label: 'Panels', value: '1 Side' },
      ],
    });
  };

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 animate-fade-in">
      {/* Left Panel - Form */}
      <div className="form-section">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Add New Ad Format</h2>
            <p className="text-sm text-muted-foreground">
              Fill in the details and see live preview on the right
            </p>
          </div>
          <button
            onClick={onCancel}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
            <span>Cancel</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-border mb-4">
          <div className="flex gap-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 pb-3 border-b-2 transition-colors ${
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <ScrollArea className="h-[500px] pr-4">
          {activeTab === 'specifications' && (
            <div className="space-y-6">
              {/* Format Title */}
              <div>
                <Label className="text-sm font-medium">
                  Format Public Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  placeholder="e.g. Auto Rickshaw - Backlit 4-Side Premium"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="mt-2"
                />
              </div>

              {/* Description */}
              <div>
                <Label className="text-sm font-medium">About This Specification</Label>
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
                <Label className="text-sm font-medium">Ad Space Name</Label>
                <Input
                  placeholder="e.g. Hood Panel, Back Panel"
                  value={formData.adSpaceName}
                  onChange={(e) => setFormData({ ...formData, adSpaceName: e.target.value })}
                  className="mt-2"
                />
              </div>

              {/* Dimensions */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Dimensions</Label>
                
                {/* Ad Space Total */}
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-muted-foreground">Ad Space (Total)</p>
                  <p className="text-lg font-medium text-foreground">{totalArea.toFixed(2)} sq ft total</p>
                </div>

                {/* Hood Size */}
                <div className="border-b border-border py-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium uppercase text-muted-foreground">Hood Size</span>
                    <Switch
                      checked={formData.hoodEnabled}
                      onCheckedChange={(checked) => setFormData({ ...formData, hoodEnabled: checked })}
                    />
                  </div>
                  {formData.hoodEnabled && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground">Width (feet)</Label>
                        <Input
                          type="number"
                          value={formData.hoodWidth}
                          onChange={(e) => setFormData({ ...formData, hoodWidth: parseFloat(e.target.value) || 0 })}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Height (feet)</Label>
                        <Input
                          type="number"
                          value={formData.hoodHeight}
                          onChange={(e) => setFormData({ ...formData, hoodHeight: parseFloat(e.target.value) || 0 })}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Back Size */}
                <div className="border-b border-border py-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium uppercase text-muted-foreground">Back Size</span>
                    <Switch
                      checked={formData.backEnabled}
                      onCheckedChange={(checked) => setFormData({ ...formData, backEnabled: checked })}
                    />
                  </div>
                  {formData.backEnabled && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-muted-foreground">Width (feet)</Label>
                          <Input
                            type="number"
                            value={formData.backWidth}
                            onChange={(e) => setFormData({ ...formData, backWidth: parseFloat(e.target.value) || 0 })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Height (feet)</Label>
                          <Input
                            type="number"
                            value={formData.backHeight}
                            onChange={(e) => setFormData({ ...formData, backHeight: parseFloat(e.target.value) || 0 })}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <p className="text-sm text-primary text-right mt-2">
                        = {(formData.backWidth * formData.backHeight).toFixed(2)} Sqft
                      </p>
                    </>
                  )}
                </div>

                {/* Side Size */}
                <div className="py-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium uppercase text-muted-foreground">Side Size</span>
                    <Switch
                      checked={formData.sideEnabled}
                      onCheckedChange={(checked) => setFormData({ ...formData, sideEnabled: checked })}
                    />
                  </div>
                  {formData.sideEnabled && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-muted-foreground">Width (feet)</Label>
                          <Input
                            type="number"
                            value={formData.sideWidth}
                            onChange={(e) => setFormData({ ...formData, sideWidth: parseFloat(e.target.value) || 0 })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Height (feet)</Label>
                          <Input
                            type="number"
                            value={formData.sideHeight}
                            onChange={(e) => setFormData({ ...formData, sideHeight: parseFloat(e.target.value) || 0 })}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <p className="text-sm text-primary text-right mt-2">
                        = {(formData.sideWidth * formData.sideHeight).toFixed(2)} Sqft each (Total: {(formData.sideWidth * formData.sideHeight * 2).toFixed(2)} Sqft)
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Basic Vehicle Details */}
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-medium text-foreground">Basic Vehicle Details</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={handleLoadDefaults} className="text-muted-foreground">
                      <Sparkles className="w-4 h-4 mr-1" />
                      Load Defaults
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleAddDetail}>
                      <Plus className="w-4 h-4 mr-1" />
                      Add Detail
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  {formData.vehicleDetails.map((detail) => (
                    <div key={detail.id} className="flex items-center gap-3">
                      <Input
                        placeholder="Label"
                        value={detail.label}
                        onChange={(e) => handleDetailChange(detail.id, 'label', e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        placeholder="Value"
                        value={detail.value}
                        onChange={(e) => handleDetailChange(detail.id, 'value', e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveDetail(detail.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="space-y-6">
              {/* Cost Per Day */}
              <div>
                <Label className="text-sm font-medium">Cost Per Vehicle Per Day (₹)</Label>
                <Input
                  type="number"
                  value={formData.costPerDay}
                  onChange={(e) => setFormData({ ...formData, costPerDay: parseFloat(e.target.value) || 0 })}
                  className="mt-2"
                />
              </div>

              {/* Installation Charge */}
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-sm font-medium">Installation Charge</Label>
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

              {/* Maintenance Charge */}
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-sm font-medium">Maintenance Charge Per Day</Label>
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
                  <Label className="text-sm font-medium">GST (%)</Label>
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
                <Label className="text-sm font-medium mb-3 block">Minimum Order Requirements</Label>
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
                <div className="mt-4 p-3 bg-success-muted rounded-lg">
                  <p className="text-sm text-success">
                    Min Campaign Value: ₹{minCampaignValue.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bulk' && (
            <div className="space-y-6">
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
                          <div className="relative">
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
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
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

              {/* Duration Discounts */}
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-medium text-foreground">Duration Discounts</h3>
                    <p className="text-sm text-muted-foreground">Tiered discounts based on campaign duration</p>
                  </div>
                  <Switch
                    checked={formData.durationDiscountsEnabled}
                    onCheckedChange={(checked) => setFormData({ ...formData, durationDiscountsEnabled: checked })}
                  />
                </div>

                {formData.durationDiscountsEnabled && (
                  <div className="space-y-3">
                    {formData.durationDiscountTiers.map((tier, index) => (
                      <div key={tier.id} className="flex items-center gap-3">
                        <div className="flex-1 grid grid-cols-3 gap-2">
                          <Input
                            type="number"
                            value={tier.minDays}
                            onChange={(e) => {
                              const newTiers = [...formData.durationDiscountTiers];
                              newTiers[index].minDays = parseInt(e.target.value) || 0;
                              setFormData({ ...formData, durationDiscountTiers: newTiers });
                            }}
                            placeholder="Min Days"
                          />
                          <Input
                            type="number"
                            value={tier.maxDays || ''}
                            onChange={(e) => {
                              const newTiers = [...formData.durationDiscountTiers];
                              newTiers[index].maxDays = e.target.value ? parseInt(e.target.value) : null;
                              setFormData({ ...formData, durationDiscountTiers: newTiers });
                            }}
                            placeholder="Max Days"
                          />
                          <Input
                            type="number"
                            value={tier.discount}
                            onChange={(e) => {
                              const newTiers = [...formData.durationDiscountTiers];
                              newTiers[index].discount = parseInt(e.target.value) || 0;
                              setFormData({ ...formData, durationDiscountTiers: newTiers });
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
                              durationDiscountTiers: formData.durationDiscountTiers.filter((t) => t.id !== tier.id),
                            });
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const lastTier = formData.durationDiscountTiers[formData.durationDiscountTiers.length - 1];
                        setFormData({
                          ...formData,
                          durationDiscountTiers: [
                            ...formData.durationDiscountTiers,
                            { id: Date.now().toString(), minDays: (lastTier?.maxDays || 0) + 1, maxDays: null, discount: 0 },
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

              {/* Save Button */}
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="ghost" onClick={onCancel}>
                  Cancel
                </Button>
                <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary-hover">
                  Save Format
                </Button>
              </div>
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right Panel - Live Preview */}
      <div className="form-section bg-muted/30">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <Eye className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">Live Preview</h3>
              <p className="text-xs text-muted-foreground">Updates in real-time</p>
            </div>
          </div>
          <Badge variant="outline" className="bg-success-muted text-success border-success/30">
            <span className="w-2 h-2 bg-success rounded-full mr-2"></span>
            New
          </Badge>
        </div>

        <div className="bg-background rounded-lg border border-border p-4 space-y-6">
          {/* Preview Header */}
          <div className="flex items-center gap-2 text-sm text-primary">
            <Eye className="w-4 h-4" />
            Live Preview - Updates in real-time
          </div>

          {/* Title */}
          <h3 className="text-xl font-semibold text-foreground">
            {formData.title || 'Untitled Format'}
          </h3>

          {/* Detailed Specifications */}
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
              <Tag className="w-4 h-4" />
              Detailed Specifications
            </div>
            <div className="bg-muted/50 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase">Selected Format ✓</p>
                  <p className="font-medium text-foreground">{formData.title || 'Untitled Format'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase">Display Area</p>
                  <p className="font-medium text-foreground">{formData.adSpaceName || 'Not specified'}</p>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <p className="text-xs text-muted-foreground uppercase mb-3">Vehicle Details</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Back Size</p>
                    <p className="font-medium text-foreground">
                      {formData.backEnabled ? `${formData.backWidth}' x ${formData.backHeight}' (${(formData.backWidth * formData.backHeight).toFixed(0)} Sqft)` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Side Size</p>
                    <p className="font-medium text-foreground">
                      {formData.sideEnabled ? `${formData.sideWidth}' x ${formData.sideHeight}' (${(formData.sideWidth * formData.sideHeight).toFixed(0)} Sqft) each` : 'N/A'}
                    </p>
                  </div>
                  {formData.vehicleDetails.map((detail) => (
                    <div key={detail.id}>
                      <p className="text-xs text-muted-foreground">{detail.label}</p>
                      <p className="font-medium text-foreground">{detail.value || '-'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Base Pricing */}
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
              <DollarSign className="w-4 h-4" />
              Base Pricing
            </div>
            <div className="grid grid-cols-2 gap-4">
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
                <p className="font-medium text-foreground">
                  {formData.gstEnabled ? `${formData.gstPercent}%` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Maintenance/Day:</p>
                <p className="font-medium text-foreground">
                  {formData.maintenanceEnabled ? `₹${formData.maintenanceCharge}` : '₹0'}
                </p>
              </div>
            </div>
          </div>

          {/* Total Area */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Area:</span>
              <span className="text-primary font-medium flex items-center gap-1">
                <span>⬡</span> {totalArea.toFixed(2)} sq ft
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
