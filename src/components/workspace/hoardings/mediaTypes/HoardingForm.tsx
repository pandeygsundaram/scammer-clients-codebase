'use client';

import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HoardingFieldOption } from '@/lib/api/hoarding';

interface HoardingFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function HoardingForm({ formData, setFormData, materials, frameTypes }: HoardingFormProps) {
  return (
    <>
      {/* LIT Type */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">LIT Type *</h3>
        <div className="space-y-3">
          {[
            {
              value: 'non-lit',
              label: 'Non-LIT',
              desc: 'Daylight visibility only • Base price • Best for budget campaigns',
            },
            {
              value: 'front-lit',
              label: 'Front LIT',
              desc: 'External lights illuminating front • Base + 30%',
            },
            {
              value: 'back-lit',
              label: 'Back LIT',
              desc: 'Internal lighting (translucent material) • Base + 50%',
            },
            {
              value: 'led',
              label: 'LED Display / Digital',
              desc: 'Digital programmable screen • Base + 200%',
            },
          ].map((option) => (
            <div
              key={option.value}
              onClick={() => setFormData({ ...formData, litType: option.value as any })}
              className={cn(
                "p-4 border rounded-lg cursor-pointer transition-all",
                formData.litType === option.value
                  ? "border-primary bg-primary/5 ring-2 ring-primary"
                  : "border-border hover:border-primary/50"
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors",
                  formData.litType === option.value
                    ? "border-primary bg-primary"
                    : "border-border"
                )}>
                  {formData.litType === option.value && (
                    <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-foreground">
                    {option.label}
                    {formData.litType === option.value && ' (Selected)'}
                  </p>
                  <p className="text-sm text-muted-foreground">{option.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Conditional Fields Based on LIT Type */}
      {formData.litType === 'front-lit' && (
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
          <h4 className="font-medium text-foreground mb-3">Front LIT Specifications</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Number of Lights
              </label>
              <input
                type="number"
                value={formData.numberOfLights}
                onChange={(e) => setFormData({ ...formData, numberOfLights: Number(e.target.value) })}
                placeholder="e.g., 4"
                className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Light Type
              </label>
              <div className="relative">
                <select
                  value={formData.lightType}
                  onChange={(e) => setFormData({ ...formData, lightType: e.target.value })}
                  className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                >
                  <option value="">Select light type</option>
                  <option value="led">LED</option>
                  <option value="halogen">Halogen</option>
                  <option value="fluorescent">Fluorescent</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      {formData.litType === 'back-lit' && (
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
          <h4 className="font-medium text-foreground mb-3">Back LIT Specifications</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Light Source
              </label>
              <div className="relative">
                <select
                  value={formData.lightSource}
                  onChange={(e) => setFormData({ ...formData, lightSource: e.target.value })}
                  className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                >
                  <option value="">Select light source</option>
                  <option value="led_panel">LED Panel</option>
                  <option value="fluorescent">Fluorescent Tubes</option>
                  <option value="led_strips">LED Strips</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Color Temperature
              </label>
              <div className="relative">
                <select
                  value={formData.colorTemperature}
                  onChange={(e) => setFormData({ ...formData, colorTemperature: e.target.value })}
                  className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                >
                  <option value="">Select color temperature</option>
                  <option value="warm">Warm White (3000K)</option>
                  <option value="neutral">Neutral White (4000K)</option>
                  <option value="daylight">Daylight (6500K)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      {formData.litType === 'led' && (
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
          <h4 className="font-medium text-foreground mb-3">LED Display Specifications</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Resolution
              </label>
              <div className="relative">
                <select
                  value={formData.resolution}
                  onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
                  className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                >
                  <option value="">Select resolution</option>
                  <option value="hd">HD (1280x720)</option>
                  <option value="full_hd">Full HD (1920x1080)</option>
                  <option value="4k">4K (3840x2160)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Pixel Pitch (mm)
              </label>
              <input
                type="number"
                value={formData.pixelPitch}
                onChange={(e) => setFormData({ ...formData, pixelPitch: Number(e.target.value) })}
                placeholder="e.g., 6"
                className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>
      )}

      {/* Material */}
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
              Frame Type *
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

      {/* Visibility Specifications */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Visibility Specifications</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Height from Ground (ft) *
            </label>
            <input
              type="number"
              value={formData.heightFromGround}
              onChange={(e) => setFormData({ ...formData, heightFromGround: e.target.value })}
              className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Viewing Distance (m) *
            </label>
            <input
              type="number"
              value={formData.viewingDistance}
              onChange={(e) => setFormData({ ...formData, viewingDistance: e.target.value })}
              className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Viewing Angle *
            </label>
            <div className="relative">
              <select
                value={formData.viewingAngle}
                onChange={(e) => setFormData({ ...formData, viewingAngle: e.target.value as any })}
                className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
              >
                <option value="90">90° (One side)</option>
                <option value="180">180° (Two sides)</option>
                <option value="360">360° (All sides)</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
