'use client';

import { useState, useEffect } from 'react';
import { Button }   from '@/components/ui/button';
import { Input }    from '@/components/ui/input';
import { Label }    from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch }   from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import {
  Upload, Info, CheckCircle2, Plus, Trash2, Loader2, Sparkles,
} from 'lucide-react';
import {
  paidAdsAPI,
  type LookupItem,
  type PaidAdsMetric,
  type EngagementMetricInput,
} from '@/lib/api/PaidAds/paidAdsAPI';

// ── Types ─────────────────────────────────────────────────────────────────────

interface VolumeDiscount {
  from_quantity: string;
  to_quantity: string;
  discount_percentage: string;
}

interface MetricRow {
  uid: string;
  matrics_id: string;
  base_price: string;
  min_order: string;
  discounts: VolumeDiscount[];
}

interface Props {
  onSuccess: () => void;
}

function uid() { return Math.random().toString(36).slice(2); }
function emptyRow(): MetricRow {
  return { uid: uid(), matrics_id: '', base_price: '', min_order: '', discounts: [] };
}

// ─────────────────────────────────────────────────────────────────────────────

export function CreateIndividualAd({ onSuccess }: Props) {
  const [activeTab, setActiveTab] = useState<'basic' | 'pricing'>('basic');

  // Lookup data derived from existing ads + metrics endpoint
  const [categories,  setCategories]  = useState<LookupItem[]>([]);
  const [platforms,   setPlatforms]   = useState<LookupItem[]>([]);
  const [adFormats,   setAdFormats]   = useState<LookupItem[]>([]);
  const [metrics,     setMetrics]     = useState<PaidAdsMetric[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [metaError,   setMetaError]   = useState('');

  // Basic fields
  const [category,     setCategory]     = useState('');
  const [categoryText, setCategoryText] = useState(''); // free-text fallback
  const [platform,     setPlatform]     = useState('');
  const [platformText, setPlatformText] = useState('');
  const [adFormat,     setAdFormat]     = useState('');
  const [adFormatText, setAdFormatText] = useState('');
  const [name,         setName]         = useState('');
  const [description,  setDescription]  = useState('');
  const [basePrice,    setBasePrice]    = useState('');
  const [tax,          setTax]          = useState('18');
  const [smartBundle,  setSmartBundle]  = useState(false);
  const [imageFile,    setImageFile]    = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  // Pricing
  const [metricRows, setMetricRows] = useState<MetricRow[]>([emptyRow()]);

  // Submit
  const [submitting, setSubmitting] = useState(false);

  // ── Load metadata ────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      setLoadingMeta(true);
      setMetaError('');
      try {
        // metrics is a real endpoint; categories/platforms/formats are derived
        const [mets, cats, plats, fmts] = await Promise.all([
          paidAdsAPI.getMetrics(),
          paidAdsAPI.getCategories(),
          paidAdsAPI.getPlatforms(),
          paidAdsAPI.getAdFormats(),
        ]);
        setMetrics(mets);
        setCategories(cats);
        setPlatforms(plats);
        setAdFormats(fmts);
      } catch (err: any) {
        console.error('Failed to load metadata:', err);
        setMetaError(err?.message ?? 'Failed to load form options. Please refresh.');
      } finally {
        setLoadingMeta(false);
      }
    })();
  }, []);

  // ── Image ────────────────────────────────────────────────────────────────────
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('Image must be under 10 MB'); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // ── Metric helpers ────────────────────────────────────────────────────────────
  const updateRow = (i: number, patch: Partial<MetricRow>) =>
    setMetricRows(rows => rows.map((r, idx) => idx === i ? { ...r, ...patch } : r));

  const updateDiscount = (ri: number, di: number, patch: Partial<VolumeDiscount>) =>
    setMetricRows(rows => rows.map((r, idx) =>
      idx !== ri ? r : { ...r, discounts: r.discounts.map((d, didx) => didx === di ? { ...d, ...patch } : d) }
    ));

  const removeDiscount = (ri: number, di: number) =>
    setMetricRows(rows => rows.map((r, idx) =>
      idx !== ri ? r : { ...r, discounts: r.discounts.filter((_, didx) => didx !== di) }
    ));

  // ── Effective values — dropdown id OR free-text ───────────────────────────────
  // When we have existing ads we show a dropdown (id-based).
  // When no existing ads, the user types a free text name.
  // The backend field accepts whatever we send (UUID if known, else name string).
  const effectiveCategory = category || categoryText.trim();
  const effectivePlatform  = platform  || platformText.trim();
  const effectiveAdFormat  = adFormat  || adFormatText.trim();

  // ── Validation ───────────────────────────────────────────────────────────────
  const validateBasic = (): string | null => {
    if (!effectiveCategory) return 'Category is required.';
    if (!effectivePlatform)  return 'Platform is required.';
    if (!effectiveAdFormat)  return 'Ad format is required.';
    if (!name.trim())        return 'Ad name is required.';
    if (!basePrice || Number(basePrice) <= 0) return 'Enter a valid base price.';
    return null;
  };

  const validatePricing = (): string | null => {
    for (let i = 0; i < metricRows.length; i++) {
      const r = metricRows[i];
      if (!r.matrics_id)               return `Metric row ${i + 1}: select a metric.`;
      if (!r.base_price || Number(r.base_price) <= 0) return `Metric row ${i + 1}: enter a valid base price.`;
      if (!r.min_order  || Number(r.min_order)  < 1)  return `Metric row ${i + 1}: enter a valid min order.`;
      for (let d = 0; d < r.discounts.length; d++) {
        const disc = r.discounts[d];
        if (!disc.from_quantity || !disc.to_quantity || !disc.discount_percentage)
          return `Metric ${i + 1}, discount ${d + 1}: fill all fields.`;
        if (Number(disc.from_quantity) >= Number(disc.to_quantity))
          return `Metric ${i + 1}, discount ${d + 1}: "From" must be less than "To".`;
      }
    }
    return null;
  };

  // ── Submit ────────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const basicErr = validateBasic();
    if (basicErr)  { toast.error(basicErr); setActiveTab('basic');   return; }
    const priceErr = validatePricing();
    if (priceErr)  { toast.error(priceErr); setActiveTab('pricing'); return; }

    setSubmitting(true);
    try {
      const engagementMetrics: EngagementMetricInput[] = metricRows.map(r => ({
        matrics_id: r.matrics_id,
        base_price: Number(r.base_price),
        min_order:  Number(r.min_order),
        discounts:  r.discounts.map(d => ({
          from_quantity:       Number(d.from_quantity),
          to_quantity:         Number(d.to_quantity),
          discount_percentage: Number(d.discount_percentage),
        })),
      }));

      await paidAdsAPI.create({
        category:               effectiveCategory,
        platform:               effectivePlatform,
        ad_format:              effectiveAdFormat,
        name:                   name.trim(),
        description:            description.trim(),
        base_price:             Number(basePrice),
        tax:                    Number(tax),
        smart_bundling_enabled: smartBundle,
        engagement_metrics:     engagementMetrics,
        image:                  imageFile,
      });

      toast.success('Ad published successfully!');
      onSuccess();
    } catch (err: any) {
      console.error('Create paid ad error:', err);
      toast.error(err?.message ?? 'Failed to create ad. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading ───────────────────────────────────────────────────────────────────
  if (loadingMeta) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#4880FF] mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading form options…</p>
        </div>
      </div>
    );
  }

  // Auth / hard error
  if (metaError && metaError.includes('Authentication')) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <Info className="h-4 w-4 text-red-500" />
        <AlertDescription className="ml-2 text-red-700">{metaError}</AlertDescription>
      </Alert>
    );
  }

  // ── Shared field components ───────────────────────────────────────────────────
  // Shows a dropdown when we have options, free-text input otherwise
  const LookupField = ({
    label,
    options,
    value,
    onChange,
    textValue,
    onTextChange,
    placeholder,
  }: {
    label: string;
    options: LookupItem[];
    value: string;
    onChange: (v: string) => void;
    textValue: string;
    onTextChange: (v: string) => void;
    placeholder: string;
  }) => (
    <div className="space-y-2">
      <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
        {label} <span className="text-red-500">*</span>
      </Label>
      {options.length > 0 ? (
        <>
          <Select value={value} onValueChange={v => { onChange(v); onTextChange(''); }}>
            <SelectTrigger className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {options.map(o => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
              <SelectItem value="__custom__">+ Enter custom…</SelectItem>
            </SelectContent>
          </Select>
          {value === '__custom__' && (
            <Input
              placeholder={placeholder}
              value={textValue}
              onChange={e => onTextChange(e.target.value)}
              className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 mt-2"
            />
          )}
        </>
      ) : (
        <Input
          placeholder={placeholder}
          value={textValue}
          onChange={e => onTextChange(e.target.value)}
          className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
        />
      )}
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4 lg:space-y-6">
      <div>
        <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Create Individual Ad</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Set up a single ad placement with engagement-based pricing
        </p>
      </div>

      {/* No metrics warning */}
      {metrics.length === 0 && !loadingMeta && (
        <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-900/10">
          <Info className="h-4 w-4 text-amber-500" />
          <AlertDescription className="ml-2 text-amber-800 dark:text-amber-300 text-sm">
            No engagement metrics found. The metrics list will load once the backend is reachable.
          </AlertDescription>
        </Alert>
      )}

      {/* Tab bar */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm">
        <div className="flex p-1 gap-1">
          {(['basic', 'pricing'] as const).map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {i + 1}. {tab === 'basic' ? 'Ad Details' : 'Engagement Pricing'}
            </button>
          ))}
        </div>
      </div>

      {/* ── BASIC TAB ─────────────────────────────────────────────────────────── */}
      {activeTab === 'basic' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-5 space-y-4">

            <LookupField
              label="Ad Category"
              options={categories}
              value={category}
              onChange={setCategory}
              textValue={categoryText}
              onTextChange={setCategoryText}
              placeholder="e.g. Search Ads"
            />

            <LookupField
              label="Platform"
              options={platforms}
              value={platform}
              onChange={setPlatform}
              textValue={platformText}
              onTextChange={setPlatformText}
              placeholder="e.g. Google Ads"
            />

            <LookupField
              label="Ad Format"
              options={adFormats}
              value={adFormat}
              onChange={setAdFormat}
              textValue={adFormatText}
              onTextChange={setAdFormatText}
              placeholder="e.g. Text Ads"
            />

            {/* Name */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Ad Name <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="e.g. Premium Google Search Campaign"
                value={name}
                onChange={e => setName(e.target.value)}
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                maxLength={200}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Description</Label>
              <Textarea
                placeholder="Brief description of this ad placement…"
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 resize-none"
                maxLength={1000}
              />
            </div>

            {/* Base Price + Tax */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Base Price (₹) <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 5000"
                  value={basePrice}
                  onChange={e => setBasePrice(e.target.value)}
                  className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Tax / GST (%)</Label>
                <div className="flex gap-1">
                  {['0', '5', '18', '28'].map(rate => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setTax(rate)}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border-2 ${
                        tax === rate
                          ? 'bg-white dark:bg-gray-700 border-[#4880FF] text-[#4880FF] shadow-sm'
                          : 'bg-white dark:bg-gray-700 border-transparent text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      {rate}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Smart Bundling */}
            <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Smart Bundling</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Bundle complementary metrics to incentivise larger orders
                  </p>
                </div>
              </div>
              <Switch
                checked={smartBundle}
                onCheckedChange={setSmartBundle}
                className="data-[state=checked]:bg-green-600"
              />
            </div>

            {/* Image */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Ad Creative Image</Label>
              <label className="cursor-pointer block">
                <input type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 h-40">
                    <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={e => { e.preventDefault(); setImageFile(null); setImagePreview(''); }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <Upload className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Click to upload image</p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10 MB</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={() => {
                const err = validateBasic();
                if (err) { toast.error(err); return; }
                setActiveTab('pricing');
              }}
              className="bg-[#4880FF] hover:bg-[#386fe5] text-white"
            >
              Next: Pricing →
            </Button>
          </div>
        </div>
      )}

      {/* ── PRICING TAB ────────────────────────────────────────────────────────── */}
      {activeTab === 'pricing' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-5 space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Engagement Metric Pricing</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Add metrics and set cost-per-unit with optional volume discounts
              </p>
            </div>

            {metricRows.map((row, ri) => (
              <div key={row.uid} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Metric {ri + 1}
                  </span>
                  {metricRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setMetricRows(r => r.filter((_, idx) => idx !== ri))}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Metric select */}
                  <div className="space-y-1">
                    <Label className="text-xs text-gray-500 dark:text-gray-400">Metric *</Label>
                    {metrics.length > 0 ? (
                      <Select value={row.matrics_id} onValueChange={v => updateRow(ri, { matrics_id: v })}>
                        <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm">
                          <SelectValue placeholder="Select metric" />
                        </SelectTrigger>
                        <SelectContent>
                          {metrics.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        placeholder="Metric UUID"
                        value={row.matrics_id}
                        onChange={e => updateRow(ri, { matrics_id: e.target.value })}
                        className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm"
                      />
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-gray-500 dark:text-gray-400">Base Price (₹) *</Label>
                    <Input
                      type="number" min="0" step="0.01" placeholder="e.g. 100"
                      value={row.base_price}
                      onChange={e => updateRow(ri, { base_price: e.target.value })}
                      className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-gray-500 dark:text-gray-400">Min. Order (units) *</Label>
                    <Input
                      type="number" min="1" step="1" placeholder="e.g. 10"
                      value={row.min_order}
                      onChange={e => updateRow(ri, { min_order: e.target.value })}
                      className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm"
                    />
                  </div>
                </div>

                {/* Volume discounts */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Volume Discounts</Label>
                    <Button
                      type="button" size="sm" variant="outline"
                      className="h-6 text-xs border-[#4880FF] text-[#4880FF] hover:bg-[#4880FF]/10"
                      onClick={() => updateRow(ri, { discounts: [...row.discounts, { from_quantity: '', to_quantity: '', discount_percentage: '' }] })}
                    >
                      <Plus className="w-3 h-3 mr-1" /> Add Tier
                    </Button>
                  </div>
                  {row.discounts.length === 0 && (
                    <p className="text-xs text-gray-400 py-1">No volume discounts set</p>
                  )}
                  {row.discounts.map((d, di) => (
                    <div key={di} className="flex items-center gap-2">
                      <Input type="number" placeholder="From qty" value={d.from_quantity}
                        onChange={e => updateDiscount(ri, di, { from_quantity: e.target.value })}
                        className="h-7 text-xs flex-1 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600" />
                      <span className="text-gray-400 text-xs">–</span>
                      <Input type="number" placeholder="To qty" value={d.to_quantity}
                        onChange={e => updateDiscount(ri, di, { to_quantity: e.target.value })}
                        className="h-7 text-xs flex-1 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600" />
                      <Input type="number" placeholder="% off" value={d.discount_percentage}
                        onChange={e => updateDiscount(ri, di, { discount_percentage: e.target.value })}
                        className="h-7 text-xs w-20 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600" />
                      <button type="button" onClick={() => removeDiscount(ri, di)} className="text-red-400 hover:text-red-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <Button
              type="button" variant="outline"
              className="w-full border-dashed border-gray-300 dark:border-gray-600 text-gray-500 hover:border-[#4880FF] hover:text-[#4880FF] hover:bg-[#4880FF]/5"
              onClick={() => setMetricRows(r => [...r, emptyRow()])}
            >
              <Plus className="w-4 h-4 mr-2" /> Add Metric
            </Button>
          </div>

          {/* Summary */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-4">
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Ad Summary</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="text-xs text-gray-400">Category</p>
                <p className="font-medium text-gray-900 dark:text-white truncate">
                  {categories.find(c => c.id === category)?.name || categoryText || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Platform</p>
                <p className="font-medium text-gray-900 dark:text-white truncate">
                  {platforms.find(p => p.id === platform)?.name || platformText || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Base Price</p>
                <p className="font-bold text-[#4880FF]">₹{basePrice || '0'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Tax</p>
                <p className="font-medium text-gray-900 dark:text-white">{tax}%</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Metrics</p>
                <p className="font-medium text-gray-900 dark:text-white">{metricRows.length} configured</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Smart Bundling</p>
                <p className={`font-medium ${smartBundle ? 'text-green-600' : 'text-gray-500'}`}>
                  {smartBundle ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-between gap-3">
            <Button variant="outline" onClick={() => setActiveTab('basic')} className="border-gray-200 dark:border-gray-700">
              ← Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-[#4880FF] hover:bg-[#386fe5] text-white min-w-[160px]"
            >
              {submitting
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Publishing…</>
                : <><CheckCircle2 className="w-4 h-4 mr-2" /> Publish Ad</>
              }
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}