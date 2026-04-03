// components/workspace/transit-media/vehicle-form/Step2AdFormats.tsx

'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus, Eye, Trash2, Edit2, Check, X, Tag, DollarSign, Package,
  TrendingDown, Layers, Sparkles, Info, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getVehicleDimensionFields, calculateTotalArea } from '@/lib/utils/vehicleDimensions';
import {
  DEFAULT_BULK_DISCOUNT_TIERS,
  DEFAULT_DURATION_DISCOUNT_TIERS,
} from '@/types/transitMedia';
import type { CreateAdFormatPayload, BulkDiscountTier, DurationDiscountTier } from '@/types/transitMedia';

// ─────────────────────────────────────────────────────────────────────────────
// Reference formats per vehicle code
// ─────────────────────────────────────────────────────────────────────────────
const getReferenceFormats = (vehicleCode: string) => {
  const refs: Record<string, Array<{ id: string; name: string; description: string; area: string; type: string }>> = {
    auto_rickshaw: [
      {
        id: '1',
        name: 'Outfitted Backlit Ad Box',
        description: 'Tricycles outfitted with backlit advertising boxes on all four sides, provide an eye-catching and effective way to promote brands. Operating within a designated 3-4 km radius.',
        area: '15 sq ft',
        type: 'Full Wrap',
      },
      {
        id: '2',
        name: 'Hood Panel Branding',
        description: 'Front hood panel for high-visibility branding at eye level when stationary.',
        area: '6 sq ft',
        type: '1 Side',
      },
    ],
    tricycle: [
      {
        id: '1',
        name: 'Outfitted Backlit Ad Box',
        description: 'Tricycles outfitted with backlit advertising boxes on all four sides.',
        area: '15 sq ft',
        type: 'Full Wrap',
      },
    ],
    mobile_van: [
      {
        id: '1',
        name: 'Mobile Van Hoarding',
        description: 'Mobile van advertising is a powerful way to maximize brand visibility, offering an 8-hour daily presence as a moving billboard.',
        area: '72 sq ft',
        type: '2 Sides',
      },
      {
        id: '2',
        name: 'Mobile Van LED Screen',
        description: "Ads are displayed on LED screens placed on the driver's side of the van which travels approx. 8 hours per day.",
        area: '32 sq ft',
        type: '2 Sides',
      },
      {
        id: '3',
        name: '3D Digital Screen on Mobile Van',
        description: 'Ads displayed on a 3D Digital Screen mounted on a mobile van, operating for around 8 hours a day through high-traffic areas.',
        area: '50 sq ft',
        type: '1 Side',
      },
    ],
    promotion_tablo: [
      {
        id: '1',
        name: 'Film Promotion Tablo',
        description: 'Film Movie Team travel across city and do the Publicity. Playing Song, Trailer, Poster and other content.',
        area: '60 sq ft',
        type: 'Full Wrap',
      },
    ],
  };
  return refs[vehicleCode] || refs['auto_rickshaw'];
};

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface Step2AdFormatsProps {
  addedFormats: CreateAdFormatPayload[];
  onAddFormat: (format: CreateAdFormatPayload) => void;
  onUpdateFormat: (index: number, format: CreateAdFormatPayload) => void;
  onRemoveFormat: (index: number) => void;
  vehicleCode: string;
}

type FormTab = 'specifications' | 'pricing' | 'bulk';

interface DimensionState {
  width: number;
  height: number;
  enabled: boolean;
}

interface FormState {
  title: string;
  description: string;
  adSpaceName: string;
  dimensions: Record<string, DimensionState>;
  vehicleDetails: Array<{ id: string; label: string; value: string }>;
  costPerDay: number;
  installationEnabled: boolean;
  installationCharge: number;
  maintenanceEnabled: boolean;
  maintenanceCharge: number;
  gstEnabled: boolean;
  gstPercent: number;
  minVehicles: number;
  minDays: string;
  bulkDiscountsEnabled: boolean;
  bulkDiscountTiers: Array<{ id: string; minQty: number; maxQty: number | null; discount: number }>;
  durationDiscountsEnabled: boolean;
  durationDiscountTiers: Array<{ id: string; minDays: number; maxDays: number | null; discount: number }>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Default form state
// ─────────────────────────────────────────────────────────────────────────────
const defaultFormState = (): FormState => ({
  title: '',
  description: '',
  adSpaceName: '',
  dimensions: {
    hood: { width: 3, height: 2, enabled: false },
    back: { width: 2.5, height: 2, enabled: true },
    side: { width: 4, height: 2, enabled: true },
    main: { width: 12, height: 6, enabled: true },
  },
  vehicleDetails: [
    { id: '1', label: 'Material', value: 'Premium Vinyl' },
    { id: '2', label: 'Lighting', value: 'non illuminated' },
  ],
  costPerDay: 0,
  installationEnabled: false,
  installationCharge: 0,
  maintenanceEnabled: false,
  maintenanceCharge: 0,
  gstEnabled: true,
  gstPercent: 18,
  minVehicles: 1,
  minDays: '30',
  bulkDiscountsEnabled: true,
  bulkDiscountTiers: DEFAULT_BULK_DISCOUNT_TIERS.map((t, i) => ({
    id: i.toString(),
    minQty: t.min_qty,
    maxQty: t.max_qty,
    discount: t.discount,
  })),
  durationDiscountsEnabled: true,
  durationDiscountTiers: DEFAULT_DURATION_DISCOUNT_TIERS.map((t, i) => ({
    id: i.toString(),
    minDays: t.min_days,
    maxDays: t.max_days,
    discount: t.discount,
  })),
});

// ─────────────────────────────────────────────────────────────────────────────
// Helper: convert form → CreateAdFormatPayload
// ─────────────────────────────────────────────────────────────────────────────
function formToPayload(form: FormState, vehicleCode: string, totalArea: number): CreateAdFormatPayload {
  const dimFields = getVehicleDimensionFields(vehicleCode);
  const dimensions: CreateAdFormatPayload['dimensions'] = {};

  dimFields.forEach((field) => {
    const d = form.dimensions[field.key];
    if (d?.enabled && d.width > 0 && d.height > 0) {
      (dimensions as any)[field.key] = { width: d.width, height: d.height };
    }
  });

  const lightingDetail = form.vehicleDetails.find((d) =>
    d.label.toLowerCase().includes('light')
  );

  return {
    name: form.title,
    description: form.description,
    display_area: form.adSpaceName,
    total_area: totalArea,
    lighting: lightingDetail?.value || 'non-illuminated',
    dimensions: Object.keys(dimensions).length > 0 ? dimensions : undefined,
    daily_rate: form.costPerDay,
    installation_charge: form.installationEnabled ? form.installationCharge : 0,
    maintenance_charge: form.maintenanceEnabled ? form.maintenanceCharge : 0,
    gst_percent: form.gstEnabled ? form.gstPercent : 18,
    min_vehicles: form.minVehicles,
    min_days: parseInt(form.minDays) || 30,
    bulk_discounts: form.bulkDiscountsEnabled
      ? form.bulkDiscountTiers.map((t) => ({
          min_qty: t.minQty,
          max_qty: t.maxQty ?? 999999,
          discount: t.discount,
        }))
      : [],
    duration_discounts: form.durationDiscountsEnabled
      ? form.durationDiscountTiers.map((t) => ({
          min_days: t.minDays,
          max_days: t.maxDays ?? 999999,
          discount: t.discount,
        }))
      : [],
    is_active: true,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
export function Step2AdFormats({
  addedFormats,
  onAddFormat,
  onUpdateFormat,
  onRemoveFormat,
  vehicleCode,
}: Step2AdFormatsProps) {
  const { toast } = useToast();
  const referenceFormats = getReferenceFormats(vehicleCode);
  const dimensionFields = getVehicleDimensionFields(vehicleCode);

  // Editor state
  const [isEditing, setIsEditing] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // null = new
  const [activeTab, setActiveTab] = useState<FormTab>('specifications');
  const [form, setForm] = useState<FormState>(defaultFormState());

  // Live preview derived from form
  const totalArea = calculateTotalArea(vehicleCode, form.dimensions);
  const minCampaignValue = form.minVehicles * form.costPerDay * (parseInt(form.minDays) || 0);
  const livePayload = isEditing ? formToPayload(form, vehicleCode, totalArea) : null;

  // ── Open blank form ────────────────────────────────────────────────────────
  const openNew = () => {
    setForm(defaultFormState());
    setEditingIndex(null);
    setActiveTab('specifications');
    setIsEditing(true);
  };

  // ── Open existing format for edit ─────────────────────────────────────────
  const openEdit = (format: CreateAdFormatPayload, index: number) => {
    const newForm = defaultFormState();
    newForm.title = format.name;
    newForm.description = format.description;
    newForm.adSpaceName = format.display_area;
    newForm.costPerDay = format.daily_rate;
    newForm.installationEnabled = (format.installation_charge || 0) > 0;
    newForm.installationCharge = format.installation_charge || 0;
    newForm.maintenanceEnabled = (format.maintenance_charge || 0) > 0;
    newForm.maintenanceCharge = format.maintenance_charge || 0;
    newForm.gstEnabled = (format.gst_percent || 0) > 0;
    newForm.gstPercent = format.gst_percent || 18;
    newForm.minVehicles = format.min_vehicles;
    newForm.minDays = format.min_days.toString();

    if (format.dimensions) {
      const dims = { ...newForm.dimensions };
      Object.entries(format.dimensions).forEach(([key, val]: any) => {
        if (dims[key]) {
          dims[key] = { width: val.width, height: val.height, enabled: true };
        }
      });
      newForm.dimensions = dims;
    }

    if (format.bulk_discounts?.length) {
      newForm.bulkDiscountsEnabled = true;
      newForm.bulkDiscountTiers = format.bulk_discounts.map((d, i) => ({
        id: i.toString(),
        minQty: d.min_qty,
        maxQty: d.max_qty,
        discount: d.discount,
      }));
    }
    if (format.duration_discounts?.length) {
      newForm.durationDiscountsEnabled = true;
      newForm.durationDiscountTiers = format.duration_discounts.map((d, i) => ({
        id: i.toString(),
        minDays: d.min_days,
        maxDays: d.max_days,
        discount: d.discount,
      }));
    }

    setForm(newForm);
    setEditingIndex(index);
    setActiveTab('specifications');
    setIsEditing(true);
  };

  // ── Load reference format into editor ─────────────────────────────────────
  const loadReference = (ref: (typeof referenceFormats)[0]) => {
    const newForm = defaultFormState();
    newForm.title = ref.name;
    newForm.description = ref.description;
    newForm.adSpaceName = ref.area;
    setForm(newForm);
    setEditingIndex(null);
    setActiveTab('specifications');
    setIsEditing(true);
    toast({ title: `Loaded "${ref.name}"`, description: 'Customise and save the format.' });
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = () => {
    if (!form.title.trim()) {
      toast({ title: 'Title required', description: 'Please enter a format title.', variant: 'destructive' });
      setActiveTab('specifications');
      return;
    }
    const payload = formToPayload(form, vehicleCode, totalArea);
    if (editingIndex !== null) {
      onUpdateFormat(editingIndex, payload);
      toast({ title: 'Format updated', description: `"${form.title}" has been updated.` });
    } else {
      onAddFormat(payload);
      toast({ title: 'Format added', description: `"${form.title}" has been added.` });
    }
    setIsEditing(false);
    setEditingIndex(null);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditingIndex(null);
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const setDim = (key: string, field: 'width' | 'height' | 'enabled', value: number | boolean) => {
    setForm((prev) => ({
      ...prev,
      dimensions: {
        ...prev.dimensions,
        [key]: { ...prev.dimensions[key], [field]: value },
      },
    }));
  };

  const formatRupee = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 font-['Poppins']">

      {/* ── ROW 1: Reference | Added (always visible) ── */}
      <div className="grid grid-cols-2 gap-6" style={{ height: 460 }}>

        {/* LEFT – Reference Ad Formats */}
        <div className="flex flex-col border-2 border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">Reference Ad Formats</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Select a reference to start</p>
            </div>
            <Badge variant="outline" className="text-[11px] border-slate-200 text-slate-500 bg-slate-50">
              {referenceFormats.length} References
            </Badge>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-3 space-y-3">
              {referenceFormats.map((ref) => {
                const alreadyAdded = addedFormats.some((f) => f.name === ref.name);
                return (
                  <button
                    key={ref.id}
                    onClick={() => !alreadyAdded && loadReference(ref)}
                    disabled={alreadyAdded}
                    className={`w-full text-left p-4 border-2 rounded-xl transition-all group ${
                      alreadyAdded
                        ? 'border-emerald-200 bg-emerald-50/50 cursor-default'
                        : 'border-slate-200 hover:border-[#4880FF] hover:bg-[#EFF1FE]/40 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-1.5">
                      <span className={`text-[13px] font-semibold ${alreadyAdded ? 'text-emerald-700' : 'text-slate-900 group-hover:text-[#4880FF]'}`}>
                        {ref.name}
                      </span>
                      {alreadyAdded ? (
                        <Badge className="bg-emerald-500 text-white text-[10px] h-5 px-1.5 shrink-0">
                          <Check className="w-2.5 h-2.5 mr-1" /> Added
                        </Badge>
                      ) : (
                        <span className="text-[10px] text-[#4880FF] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 shrink-0">
                          <Sparkles className="w-3 h-3" /> Use this
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-2">{ref.description}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#4880FF] bg-[#EFF1FE] px-2 py-0.5 rounded-full">{ref.area}</span>
                      <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{ref.type}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* RIGHT – Added Ad Formats */}
        <div className="flex flex-col border-2 border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">Added Ad Formats</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Manage your fleet formats</p>
            </div>
            <Button
              size="sm"
              onClick={openNew}
              className="bg-[#4880FF] hover:bg-[#3A66CC] text-white h-8 text-[12px] font-semibold px-3"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add New
            </Button>
          </div>

          <ScrollArea className="flex-1">
            {addedFormats.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center py-16 text-center px-6">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                  <Layers className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-[13px] font-semibold text-slate-700 mb-1">No Ad Formats Added</p>
                <p className="text-[11px] text-slate-400 mb-4 max-w-[180px] leading-relaxed">
                  Select a reference or create a custom format to get started.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={openNew}
                  className="text-[#4880FF] border-[#4880FF]/30 hover:bg-[#EFF1FE] text-[12px] h-8"
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Create Custom Format
                </Button>
              </div>
            ) : (
              <div className="p-3 space-y-3">
                {addedFormats.map((format, index) => (
                  <div
                    key={index}
                    className={`border-2 rounded-xl p-3 group transition-all ${
                      editingIndex === index
                        ? 'border-[#4880FF] bg-[#EFF1FE]/30'
                        : 'border-slate-200 bg-white hover:border-[#4880FF]/40 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0 mr-3">
                        <h4 className="text-[13px] font-bold text-slate-900 truncate">{format.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{format.description || 'No description'}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(format, index)}
                          className="h-7 w-7 hover:bg-[#EFF1FE] hover:text-[#4880FF]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onRemoveFormat(index)}
                          className="h-7 w-7 hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Display Area</p>
                        <p className="text-[12px] font-semibold text-slate-700">{format.display_area || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Total Area</p>
                        <p className="text-[12px] font-semibold text-[#4880FF]">{format.total_area.toFixed(1)} sq ft</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Daily Rate</p>
                        <p className="text-[13px] font-bold text-[#4880FF]">
                          ₹{format.daily_rate.toLocaleString()}
                          <span className="text-[10px] font-normal text-slate-400 ml-0.5">/day</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Setup & Tax</p>
                        <p className="text-[11px] text-slate-600">
                          Install: {format.installation_charge ? `₹${format.installation_charge}` : 'Free'}
                          {' · '}GST: {format.gst_percent || 0}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>

      {/* ── ROW 2: Inline Editor + Live Preview (only when editing) ── */}
      {isEditing && (
        <div className="grid grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ minHeight: 700 }}>

          {/* LEFT – Form Panel */}
          <div className="flex flex-col border-2 border-[#4880FF]/30 rounded-xl overflow-hidden bg-white shadow-sm">

            {/* Form Header */}
            <div className="px-5 py-4 bg-[#EFF1FE]/50 border-b border-[#4880FF]/20 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  {editingIndex !== null ? 'Edit Ad Format' : 'Add New Ad Format'}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Fill in the details — live preview updates on the right</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                className="h-7 text-[11px] text-slate-500 hover:text-red-500 hover:bg-red-50 gap-1.5 px-2"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </Button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 shrink-0 bg-white">
              {([
                { id: 'specifications', label: 'Specifications', Icon: Tag },
                { id: 'pricing', label: 'Pricing', Icon: DollarSign },
                { id: 'bulk', label: 'Bulk & Minimums', Icon: Package },
              ] as const).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 text-[12px] font-semibold transition-colors ${
                    activeTab === id
                      ? 'border-[#4880FF] text-[#4880FF]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Scrollable form body */}
            <ScrollArea className="flex-1">
              <div className="p-5 space-y-5">

                {/* ── SPECIFICATIONS TAB ──────────────────────────────────── */}
                {activeTab === 'specifications' && (
                  <>
                    <div>
                      <Label className="text-[12px] font-semibold text-slate-700 mb-1.5 block">Format Public Title *</Label>
                      <Input
                        placeholder="e.g. Auto Rickshaw – Backlit 4-Side Premium"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        className="border-slate-300 focus:border-[#4880FF] text-[13px] h-10"
                      />
                    </div>

                    <div>
                      <Label className="text-[12px] font-semibold text-slate-700 mb-1.5 block">About This Specification</Label>
                      <Textarea
                        placeholder="Describe the ad format, placement, and visibility"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        rows={3}
                        className="border-slate-300 focus:border-[#4880FF] text-[12px] resize-none"
                      />
                    </div>

                    <div>
                      <Label className="text-[12px] font-semibold text-slate-700 mb-1.5 block">Ad Space Name</Label>
                      <Input
                        placeholder="e.g. Hood Panel, Back Panel, 4-Side Backlit Box"
                        value={form.adSpaceName}
                        onChange={(e) => setForm({ ...form, adSpaceName: e.target.value })}
                        className="border-slate-300 focus:border-[#4880FF] text-[13px] h-10"
                      />
                    </div>

                    {/* Dimensions */}
                    <div>
                      <Label className="text-[12px] font-semibold text-slate-700 mb-2 block">Dimensions</Label>
                      <div className="bg-[#EFF1FE]/40 border border-[#4880FF]/20 rounded-lg p-3 mb-3">
                        <p className="text-[10px] font-bold text-[#4880FF] uppercase tracking-wider mb-0.5">Total Area</p>
                        <p className="text-[15px] font-bold text-slate-900">{totalArea.toFixed(2)} sq ft</p>
                      </div>

                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        {dimensionFields.map((field, idx) => {
                          const dim = form.dimensions[field.key] || { width: 0, height: 0, enabled: false };
                          return (
                            <div key={field.key} className={`${idx > 0 ? 'border-t border-slate-200' : ''}`}>
                              <div className="flex items-center justify-between px-4 py-3 bg-slate-50/60">
                                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{field.label}</span>
                                <Switch
                                  checked={dim.enabled}
                                  onCheckedChange={(v) => setDim(field.key, 'enabled', v)}
                                  className="scale-75 data-[state=checked]:bg-[#4880FF]"
                                />
                              </div>
                              {dim.enabled && (
                                <div className="px-4 pb-4 pt-2 grid grid-cols-2 gap-3">
                                  <div>
                                    <Label className="text-[10px] text-slate-500 mb-1 block">Width (ft)</Label>
                                    <Input
                                      type="number" step="0.1" min="0"
                                      value={dim.width || ''}
                                      onChange={(e) => setDim(field.key, 'width', parseFloat(e.target.value) || 0)}
                                      className="h-9 text-[12px] border-slate-300 focus:border-[#4880FF]"
                                    />
                                  </div>
                                  <div>
                                    <Label className="text-[10px] text-slate-500 mb-1 block">Height (ft)</Label>
                                    <Input
                                      type="number" step="0.1" min="0"
                                      value={dim.height || ''}
                                      onChange={(e) => setDim(field.key, 'height', parseFloat(e.target.value) || 0)}
                                      className="h-9 text-[12px] border-slate-300 focus:border-[#4880FF]"
                                    />
                                  </div>
                                  <p className="col-span-2 text-[10px] text-right text-slate-500 font-medium">
                                    = {(dim.width * dim.height).toFixed(2)} sq ft
                                    {field.key === 'side' && ' each'}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Vehicle Details */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
                        <Label className="text-[12px] font-semibold text-slate-700">Basic Vehicle Details</Label>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setForm({
                              ...form,
                              vehicleDetails: [
                                { id: '1', label: 'Material', value: 'Premium Vinyl' },
                                { id: '2', label: 'Lighting', value: 'LED Backlit (6 PM – 6 AM)' },
                                { id: '3', label: 'Hood Size', value: "3' x 2' (6 Sqft)" },
                              ],
                            })}
                            className="h-7 text-[11px] text-slate-600 hover:text-[#4880FF] hover:bg-[#EFF1FE] gap-1"
                          >
                            <Sparkles className="w-3 h-3" /> Defaults
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setForm({
                              ...form,
                              vehicleDetails: [...form.vehicleDetails, { id: Date.now().toString(), label: '', value: '' }],
                            })}
                            className="h-7 text-[11px] border-[#4880FF]/30 text-[#4880FF] hover:bg-[#EFF1FE]"
                          >
                            <Plus className="w-3 h-3 mr-1" /> Add
                          </Button>
                        </div>
                      </div>
                      <div className="p-3 space-y-2">
                        {form.vehicleDetails.length === 0 && (
                          <p className="text-center py-4 text-[11px] text-slate-400 italic">No details yet. Click &quot;Add&quot; to start.</p>
                        )}
                        {form.vehicleDetails.map((d, idx) => (
                          <div key={d.id} className="flex gap-2 items-center">
                            <Input
                              placeholder="Label"
                              value={d.label}
                              onChange={(e) => {
                                const n = [...form.vehicleDetails];
                                n[idx] = { ...n[idx], label: e.target.value };
                                setForm({ ...form, vehicleDetails: n });
                              }}
                              className="flex-1 h-8 text-[12px] border-slate-200"
                            />
                            <Input
                              placeholder="Value"
                              value={d.value}
                              onChange={(e) => {
                                const n = [...form.vehicleDetails];
                                n[idx] = { ...n[idx], value: e.target.value };
                                setForm({ ...form, vehicleDetails: n });
                              }}
                              className="flex-1 h-8 text-[12px] border-slate-200"
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setForm({ ...form, vehicleDetails: form.vehicleDetails.filter((_, i) => i !== idx) })}
                              className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50 shrink-0"
                            >
                              <X className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* ── PRICING TAB ─────────────────────────────────────────── */}
                {activeTab === 'pricing' && (
                  <>
                    <div className="bg-[#EFF1FE]/60 border border-[#4880FF]/20 rounded-lg p-3 text-[11px] text-[#3A66CC] flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#4880FF]" />
                      <span><strong>Price Formula:</strong> (Base Rate × Days × Vehicles) + Installation + GST</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Cost per day */}
                      <div className="col-span-2">
                        <Label className="text-[12px] font-semibold text-slate-700 mb-1.5 block">Fixed Cost Per Day (₹) *</Label>
                        <Input
                          type="number" min="0" step="0.01"
                          value={form.costPerDay || ''}
                          onChange={(e) => setForm({ ...form, costPerDay: parseFloat(e.target.value) || 0 })}
                          placeholder="e.g. 150"
                          className="border-slate-300 focus:border-[#4880FF] h-10 text-[13px]"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">Base rate per vehicle per day</p>
                      </div>

                      {/* Installation */}
                      <div className="col-span-2 border border-slate-200 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="text-[12px] font-semibold text-slate-700">Installation Charge</p>
                            <p className="text-[10px] text-slate-400">One-time per vehicle</p>
                          </div>
                          <Switch
                            checked={form.installationEnabled}
                            onCheckedChange={(v) => setForm({ ...form, installationEnabled: v, installationCharge: v ? form.installationCharge : 0 })}
                            className="data-[state=checked]:bg-[#4880FF]"
                          />
                        </div>
                        {form.installationEnabled && (
                          <Input
                            type="number" min="0" step="0.01"
                            value={form.installationCharge || ''}
                            onChange={(e) => setForm({ ...form, installationCharge: parseFloat(e.target.value) || 0 })}
                            placeholder="e.g. 500"
                            className="border-slate-300 focus:border-[#4880FF] h-9 text-[12px]"
                          />
                        )}
                      </div>

                      {/* Maintenance */}
                      <div className="col-span-2 border border-slate-200 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="text-[12px] font-semibold text-slate-700">Maintenance Charge</p>
                            <p className="text-[10px] text-slate-400">Per vehicle per day</p>
                          </div>
                          <Switch
                            checked={form.maintenanceEnabled}
                            onCheckedChange={(v) => setForm({ ...form, maintenanceEnabled: v, maintenanceCharge: v ? form.maintenanceCharge : 0 })}
                            className="data-[state=checked]:bg-[#4880FF]"
                          />
                        </div>
                        {form.maintenanceEnabled && (
                          <Input
                            type="number" min="0" step="0.01"
                            value={form.maintenanceCharge || ''}
                            onChange={(e) => setForm({ ...form, maintenanceCharge: parseFloat(e.target.value) || 0 })}
                            placeholder="e.g. 10"
                            className="border-slate-300 focus:border-[#4880FF] h-9 text-[12px]"
                          />
                        )}
                      </div>

                      {/* GST */}
                      <div className="col-span-2 border border-slate-200 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-[12px] font-semibold text-slate-700">GST Applicable</p>
                          <Switch
                            checked={form.gstEnabled}
                            onCheckedChange={(v) => setForm({ ...form, gstEnabled: v, gstPercent: v ? 18 : 0 })}
                            className="data-[state=checked]:bg-[#4880FF]"
                          />
                        </div>
                        {form.gstEnabled && (
                          <div className="relative max-w-[120px]">
                            <Input
                              type="number" min="0" max="100"
                              value={form.gstPercent || ''}
                              onChange={(e) => setForm({ ...form, gstPercent: parseFloat(e.target.value) || 0 })}
                              className="border-slate-300 focus:border-[#4880FF] h-9 text-[12px] pr-8"
                            />
                            <span className="absolute right-3 top-2.5 text-[11px] text-slate-400">%</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Minimum Order */}
                    <div className="border border-slate-200 rounded-xl p-4 space-y-4">
                      <p className="text-[12px] font-bold text-slate-700 flex items-center gap-2">
                        <Package className="w-4 h-4 text-[#4880FF]" />
                        Minimum Order Requirements
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-[10px] text-slate-500 mb-1 block">Min Vehicles</Label>
                          <Select
                            value={form.minVehicles.toString()}
                            onValueChange={(v) => setForm({ ...form, minVehicles: parseInt(v) })}
                          >
                            <SelectTrigger className="h-9 text-[12px] border-slate-300 focus:ring-[#4880FF]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[1, 5, 10, 20, 50, 100, 200, 500].map((n) => (
                                <SelectItem key={n} value={n.toString()}>{n} vehicles</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-[10px] text-slate-500 mb-1 block">Min Days</Label>
                          <Select
                            value={form.minDays}
                            onValueChange={(v) => setForm({ ...form, minDays: v })}
                          >
                            <SelectTrigger className="h-9 text-[12px] border-slate-300 focus:ring-[#4880FF]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {['7', '15', '30', '45', '60', '90'].map((d) => (
                                <SelectItem key={d} value={d}>{d} days</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center justify-between">
                        <p className="text-[11px] text-emerald-700 font-semibold">Min Campaign Value</p>
                        <p className="text-[13px] font-bold text-emerald-700">₹{minCampaignValue.toLocaleString()}</p>
                      </div>
                    </div>
                  </>
                )}

                {/* ── BULK & MINIMUMS TAB ──────────────────────────────────── */}
                {activeTab === 'bulk' && (
                  <div className="space-y-5">
                    <div className="bg-blue-50/60 border border-blue-100 rounded-lg p-3 text-[11px] text-blue-800 flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>Discounts are applied to the base daily rate. Net Rate = Daily Rate after discount.</span>
                    </div>

                    {/* Bulk quantity discounts */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
                        <div>
                          <p className="text-[12px] font-bold text-slate-700">Bulk Vehicle Discounts</p>
                          <p className="text-[10px] text-slate-400">Tiered discounts by vehicle quantity</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {form.bulkDiscountsEnabled && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const last = form.bulkDiscountTiers.at(-1);
                                const newMin = last ? (last.maxQty ?? 0) + 1 : 1;
                                setForm({
                                  ...form,
                                  bulkDiscountTiers: [...form.bulkDiscountTiers, { id: Date.now().toString(), minQty: newMin, maxQty: null, discount: 5 }],
                                });
                              }}
                              className="h-7 text-[11px] text-[#4880FF] hover:bg-[#EFF1FE] border border-[#4880FF]/20"
                            >
                              <Plus className="w-3 h-3 mr-1" /> Add Tier
                            </Button>
                          )}
                          <Switch
                            checked={form.bulkDiscountsEnabled}
                            onCheckedChange={(v) => setForm({ ...form, bulkDiscountsEnabled: v })}
                            className="data-[state=checked]:bg-[#4880FF] scale-75"
                          />
                        </div>
                      </div>

                      {form.bulkDiscountsEnabled ? (
                        <div className="p-3 space-y-2">
                          {/* Column headers */}
                          <div className="grid grid-cols-[1fr,1fr,80px,80px,36px] gap-2 px-1">
                            {['Min Qty', 'Max Qty', 'Discount', 'Net Rate', ''].map((h, i) => (
                              <p key={i} className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{h}</p>
                            ))}
                          </div>
                          {form.bulkDiscountTiers.map((tier, idx) => (
                            <div key={tier.id} className="grid grid-cols-[1fr,1fr,80px,80px,36px] gap-2 items-center">
                              <Input
                                type="number" min="1"
                                value={tier.minQty || ''}
                                onChange={(e) => {
                                  const n = [...form.bulkDiscountTiers];
                                  n[idx].minQty = parseInt(e.target.value) || 0;
                                  setForm({ ...form, bulkDiscountTiers: n });
                                }}
                                className="h-8 text-[11px]"
                              />
                              <Input
                                type="number" min="1"
                                value={tier.maxQty || ''}
                                onChange={(e) => {
                                  const n = [...form.bulkDiscountTiers];
                                  n[idx].maxQty = e.target.value ? parseInt(e.target.value) : null;
                                  setForm({ ...form, bulkDiscountTiers: n });
                                }}
                                placeholder="∞"
                                className="h-8 text-[11px]"
                              />
                              <div className="relative">
                                <Input
                                  type="number" min="0" max="100"
                                  value={tier.discount || ''}
                                  onChange={(e) => {
                                    const n = [...form.bulkDiscountTiers];
                                    n[idx].discount = parseFloat(e.target.value) || 0;
                                    setForm({ ...form, bulkDiscountTiers: n });
                                  }}
                                  className="h-8 text-[11px] pr-5 text-right text-emerald-600 font-semibold"
                                />
                                <span className="absolute right-2 top-2 text-[9px] text-slate-400">%</span>
                              </div>
                              <div className="text-right">
                                <p className="text-[11px] font-bold text-slate-700">
                                  ₹{Math.max(0, (form.costPerDay || 0) * (1 - tier.discount / 100)).toFixed(0)}
                                </p>
                                <p className="text-[9px] text-slate-400">/day</p>
                              </div>
                              <Button
                                variant="ghost" size="icon"
                                onClick={() => setForm({ ...form, bulkDiscountTiers: form.bulkDiscountTiers.filter((_, i) => i !== idx) })}
                                className="h-8 w-8 text-slate-300 hover:text-red-500 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center py-4 text-[11px] text-slate-400 italic">Bulk discounts are disabled.</p>
                      )}
                    </div>

                    {/* Duration discounts */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
                        <div>
                          <p className="text-[12px] font-bold text-slate-700">Duration Discounts</p>
                          <p className="text-[10px] text-slate-400">Discounts by campaign duration (days)</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {form.durationDiscountsEnabled && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const last = form.durationDiscountTiers.at(-1);
                                const newMin = last ? (last.maxDays ?? 0) + 1 : 1;
                                setForm({
                                  ...form,
                                  durationDiscountTiers: [...form.durationDiscountTiers, { id: Date.now().toString(), minDays: newMin, maxDays: null, discount: 5 }],
                                });
                              }}
                              className="h-7 text-[11px] text-[#4880FF] hover:bg-[#EFF1FE] border border-[#4880FF]/20"
                            >
                              <Plus className="w-3 h-3 mr-1" /> Add Tier
                            </Button>
                          )}
                          <Switch
                            checked={form.durationDiscountsEnabled}
                            onCheckedChange={(v) => setForm({ ...form, durationDiscountsEnabled: v })}
                            className="data-[state=checked]:bg-[#4880FF] scale-75"
                          />
                        </div>
                      </div>

                      {form.durationDiscountsEnabled ? (
                        <div className="p-3 space-y-2">
                          <div className="grid grid-cols-[1fr,1fr,80px,80px,36px] gap-2 px-1">
                            {['Min Days', 'Max Days', 'Discount', 'Net Rate', ''].map((h, i) => (
                              <p key={i} className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{h}</p>
                            ))}
                          </div>
                          {form.durationDiscountTiers.map((tier, idx) => (
                            <div key={tier.id} className="grid grid-cols-[1fr,1fr,80px,80px,36px] gap-2 items-center">
                              <Input
                                type="number" min="1"
                                value={tier.minDays || ''}
                                onChange={(e) => {
                                  const n = [...form.durationDiscountTiers];
                                  n[idx].minDays = parseInt(e.target.value) || 0;
                                  setForm({ ...form, durationDiscountTiers: n });
                                }}
                                className="h-8 text-[11px]"
                              />
                              <Input
                                type="number" min="1"
                                value={tier.maxDays || ''}
                                onChange={(e) => {
                                  const n = [...form.durationDiscountTiers];
                                  n[idx].maxDays = e.target.value ? parseInt(e.target.value) : null;
                                  setForm({ ...form, durationDiscountTiers: n });
                                }}
                                placeholder="∞"
                                className="h-8 text-[11px]"
                              />
                              <div className="relative">
                                <Input
                                  type="number" min="0" max="100"
                                  value={tier.discount || ''}
                                  onChange={(e) => {
                                    const n = [...form.durationDiscountTiers];
                                    n[idx].discount = parseFloat(e.target.value) || 0;
                                    setForm({ ...form, durationDiscountTiers: n });
                                  }}
                                  className="h-8 text-[11px] pr-5 text-right text-blue-600 font-semibold"
                                />
                                <span className="absolute right-2 top-2 text-[9px] text-slate-400">%</span>
                              </div>
                              <div className="text-right">
                                <p className="text-[11px] font-bold text-slate-700">
                                  ₹{Math.max(0, (form.costPerDay || 0) * (1 - tier.discount / 100)).toFixed(0)}
                                </p>
                                <p className="text-[9px] text-slate-400">/day</p>
                              </div>
                              <Button
                                variant="ghost" size="icon"
                                onClick={() => setForm({ ...form, durationDiscountTiers: form.durationDiscountTiers.filter((_, i) => i !== idx) })}
                                className="h-8 w-8 text-slate-300 hover:text-red-500 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center py-4 text-[11px] text-slate-400 italic">Duration discounts are disabled.</p>
                      )}
                    </div>
                  </div>
                )}

              </div>
            </ScrollArea>

            {/* Save / Cancel footer */}
            <div className="shrink-0 px-5 py-4 border-t border-slate-200 bg-white flex gap-3">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="flex-1 border-slate-200 text-slate-600 hover:bg-slate-50 h-10 text-[13px] font-semibold"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1 bg-[#4880FF] hover:bg-[#3A66CC] text-white h-10 text-[13px] font-semibold shadow-sm"
              >
                <Check className="w-4 h-4 mr-2" />
                {editingIndex !== null ? 'Update Format' : 'Save Format'}
              </Button>
            </div>
          </div>

          {/* RIGHT – Live Preview */}
          <div className="flex flex-col border-2 border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
            {/* Preview header */}
            <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EFF1FE] flex items-center justify-center border border-[#4880FF]/20">
                  <Eye className="w-4 h-4 text-[#4880FF]" />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-slate-900">Live Preview</p>
                  <p className="text-[10px] text-slate-400">Updates in real-time</p>
                </div>
              </div>
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1.5 px-2.5 h-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-[10px] font-bold">{editingIndex !== null ? 'Editing' : 'New'}</span>
              </Badge>
            </div>

            {/* Dot-grid canvas */}
            <ScrollArea className="flex-1">
              <div
                className="min-h-full p-5 relative"
                style={{
                  backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              >
                <div className="relative z-10">
                  {livePayload ? (
                    <LivePreviewCard payload={livePayload} form={form} totalArea={totalArea} minCampaignValue={minCampaignValue} />
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <div className="w-16 h-16 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center mb-3">
                        <Sparkles className="w-7 h-7 text-slate-300" />
                      </div>
                      <p className="text-[13px] font-semibold text-slate-700 mb-1">Preview Canvas</p>
                      <p className="text-[11px] text-slate-400 max-w-[180px] leading-relaxed">
                        Fill in the form to see a live preview here.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Live Preview Card (inline, not a modal)
// ─────────────────────────────────────────────────────────────────────────────
function LivePreviewCard({
  payload,
  form,
  totalArea,
  minCampaignValue,
}: {
  payload: CreateAdFormatPayload;
  form: FormState;
  totalArea: number;
  minCampaignValue: number;
}) {
  const formatRupee = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  // Sample calc: 10 vehicles × 30 days
  const sampleQty = 10;
  const sampleDays = 30;
  const sampleBase = payload.daily_rate * sampleQty * sampleDays;
  const sampleInstall = (payload.installation_charge || 0) * sampleQty;
  const sampleMaint = (payload.maintenance_charge || 0) * sampleQty * sampleDays;
  const sampleSub = sampleBase + sampleInstall + sampleMaint;
  const applicableBulkDiscount = payload.bulk_discounts?.find(
    (t) => sampleQty >= t.min_qty && sampleQty <= (t.max_qty ?? Infinity)
  )?.discount || 0;
  const sampleBulkOff = (sampleSub * applicableBulkDiscount) / 100;
  const sampleAfterBulk = sampleSub - sampleBulkOff;
  const sampleGst = (sampleAfterBulk * (payload.gst_percent || 0)) / 100;
  const sampleTotal = sampleAfterBulk + sampleGst;

  return (
    <div className="border-2 border-[#4880FF] rounded-xl bg-[#EFF1FE]/30 overflow-hidden">
      {/* Title bar */}
      <div className="px-4 py-3 border-b border-[#4880FF]/20 bg-white/80 flex items-center gap-2">
        <Eye className="w-3.5 h-3.5 text-[#4880FF]" />
        <span className="text-[11px] font-semibold text-[#4880FF]">Live Preview — Updates in real-time</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Name & description */}
        <div>
          <h4 className="text-[16px] font-bold text-slate-900">{payload.name || 'Untitled Format'}</h4>
          {payload.description && (
            <div className="mt-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">About This Specification</p>
              <p className="text-[12px] text-slate-600 leading-relaxed">{payload.description}</p>
            </div>
          )}
        </div>

        {/* Specs grid */}
        <div className="bg-white border border-slate-200 rounded-xl p-3">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <span>📏</span> Detailed Specifications
          </p>

          {/* Selected format + display area */}
          <div className="bg-[#EFF1FE] border border-[#4880FF]/20 rounded-lg p-3 grid grid-cols-2 gap-3 mb-3">
            <div>
              <p className="text-[9px] font-bold text-[#4880FF] uppercase tracking-wider mb-0.5 flex items-center gap-1">
                Selected Format <Check className="w-2.5 h-2.5" />
              </p>
              <p className="text-[12px] font-semibold text-slate-900">{payload.name || '—'}</p>
            </div>
            <div>
              <p className="text-[9px] font-bold text-[#4880FF] uppercase tracking-wider mb-0.5">Display Area</p>
              <p className="text-[12px] font-semibold text-slate-900">{payload.display_area || '—'}</p>
            </div>
          </div>

          {/* Vehicle details */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-2">Vehicle Details</p>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4">
              {form.vehicleDetails.filter((d) => d.label).map((d) => (
                <div key={d.id}>
                  <p className="text-[10px] text-slate-400">{d.label}</p>
                  <p className="text-[11px] font-semibold text-slate-800">{d.value || '—'}</p>
                </div>
              ))}
              <div className="col-span-2 border-t border-slate-200 pt-2 mt-1">
                <p className="text-[10px] text-slate-400">Total Area</p>
                <p className="text-[12px] font-bold text-[#4880FF]">{totalArea.toFixed(2)} sq ft</p>
              </div>
            </div>
          </div>
        </div>

        {/* Base pricing */}
        <div className="bg-white border border-slate-200 rounded-xl p-3">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <span>💰</span> Base Pricing
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <p className="text-[10px] text-slate-400">Per Day</p>
              <p className="text-[12px] font-semibold text-slate-800">{formatRupee(payload.daily_rate)}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">Installation</p>
              <p className="text-[12px] font-semibold text-slate-800">
                {payload.installation_charge ? formatRupee(payload.installation_charge) : 'Free'}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">GST</p>
              <p className="text-[12px] font-semibold text-slate-800">{payload.gst_percent || 0}%</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">Maintenance/Day</p>
              <p className="text-[12px] font-semibold text-slate-800">
                {payload.maintenance_charge ? formatRupee(payload.maintenance_charge) : '₹0'}
              </p>
            </div>
          </div>
        </div>

        {/* Min requirements */}
        <div className="bg-white border border-slate-200 rounded-xl p-3">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <span>⚙️</span> Minimum Requirements
          </p>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-400">Min Quantity</p>
              <p className="text-[12px] font-semibold text-orange-600">{payload.min_vehicles} vehicle(s)</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-400">Min Campaign Value</p>
              <p className="text-[12px] font-semibold text-orange-600">{formatRupee(minCampaignValue)}</p>
            </div>
          </div>
        </div>

        {/* Bulk discounts */}
        {form.bulkDiscountsEnabled && form.bulkDiscountTiers.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" /> Bulk Discounts
            </p>
            <div className="space-y-1">
              {form.bulkDiscountTiers.map((t, i) => (
                <div key={i} className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">
                    {t.minQty}–{t.maxQty ?? '∞'} vehicles
                  </span>
                  <Badge variant="outline" className="text-[10px] h-5 text-emerald-600 border-emerald-200 bg-emerald-50">
                    {t.discount}% off
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sample calculation */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            💡 Sample: {sampleQty} vehicles × {sampleDays} days
          </p>
          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Media Cost</span>
              <span className="text-slate-700 font-medium">{formatRupee(sampleBase)}</span>
            </div>
            {sampleInstall > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">Installation</span>
                <span className="text-slate-700 font-medium">{formatRupee(sampleInstall)}</span>
              </div>
            )}
            {sampleMaint > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">Maintenance</span>
                <span className="text-slate-700 font-medium">{formatRupee(sampleMaint)}</span>
              </div>
            )}
            {sampleBulkOff > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Bulk Discount ({applicableBulkDiscount}%)</span>
                <span>– {formatRupee(sampleBulkOff)}</span>
              </div>
            )}
            {sampleGst > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">GST ({payload.gst_percent}%)</span>
                <span className="text-slate-700 font-medium">+ {formatRupee(sampleGst)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-1.5 mt-1">
              <span className="font-bold text-slate-900">Total</span>
              <span className="font-bold text-[#4880FF]">{formatRupee(sampleTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
