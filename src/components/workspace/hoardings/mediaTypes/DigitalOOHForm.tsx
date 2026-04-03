'use client';

import { ChevronDown } from 'lucide-react';
import { HoardingFieldOption } from '@/lib/api/hoarding';

interface DigitalOOHFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function DigitalOOHForm({ formData, setFormData, materials, frameTypes }: DigitalOOHFormProps) {
  const calculateSlotsPerHour = (displayDuration: number) => {
    if (displayDuration > 0) {
      return Math.floor(3600 / displayDuration);
    }
    return 0;
  };

  return (
    <>
      <div className="p-4 bg-purple-50 dark:bg-purple-900/10 border border-purple-200 dark:border-purple-800 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📺</span>
          <div>
            <h4 className="font-medium text-foreground mb-1">Digital OOH Specifications</h4>
            <p className="text-sm text-muted-foreground">Configure digital display parameters</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Screen Type *
          </label>
          <div className="relative">
            <select
              value={formData.screenType}
              onChange={(e) => setFormData({ ...formData, screenType: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="led">LED Screen</option>
              <option value="lcd">LCD Screen</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Resolution *
          </label>
          <div className="relative">
            <select
              value={formData.screenResolution}
              onChange={(e) => setFormData({ ...formData, screenResolution: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="hd">HD (1280x720)</option>
              <option value="full_hd">Full HD (1920x1080)</option>
              <option value="4k">4K (3840x2160)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Pixel Pitch (mm) *
          </label>
          <input
            type="number"
            value={formData.digitalPixelPitch}
            onChange={(e) => setFormData({ ...formData, digitalPixelPitch: Number(e.target.value) })}
            placeholder="e.g., 6"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Brightness (nits) *
          </label>
          <input
            type="number"
            value={formData.digitalBrightness}
            onChange={(e) => setFormData({ ...formData, digitalBrightness: Number(e.target.value) })}
            placeholder="e.g., 5000"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Refresh Rate (Hz) *
          </label>
          <input
            type="number"
            value={formData.digitalRefreshRate}
            onChange={(e) => setFormData({ ...formData, digitalRefreshRate: Number(e.target.value) })}
            placeholder="e.g., 60"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Display Duration per Slot (seconds) *
          </label>
          <input
            type="number"
            value={formData.displayDurationPerSlot}
            onChange={(e) => {
              const duration = Number(e.target.value);
              setFormData({ 
                ...formData, 
                displayDurationPerSlot: duration,
                slotsPerHour: calculateSlotsPerHour(duration)
              });
            }}
            placeholder="e.g., 10"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-foreground mb-1">
            Number of Slots per Hour *
          </label>
          <input
            type="number"
            value={formData.slotsPerHour}
            readOnly
            className="w-full px-4 py-2.5 bg-muted border border-border rounded-lg text-sm text-muted-foreground"
          />
          <p className="text-xs text-primary mt-1">
            Based on {formData.displayDurationPerSlot} sec per slot = {formData.slotsPerHour} slots/hour
          </p>
        </div>
      </div>

      {/* Material Section */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Material</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Material Type *
            </label>
            <div className="relative">
              <select
                value={formData.materialType}
                onChange={(e) => setFormData({ ...formData, materialType: e.target.value })}
                className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
              >
                <option value="">Select material</option>
                {materials.map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Frame Type
            </label>
            <div className="relative">
              <select
                value={formData.frameType}
                onChange={(e) => setFormData({ ...formData, frameType: e.target.value })}
                className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
              >
                <option value="">Select frame type</option>
                {frameTypes.map((frame) => (
                  <option key={frame.id} value={frame.id}>
                    {frame.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
