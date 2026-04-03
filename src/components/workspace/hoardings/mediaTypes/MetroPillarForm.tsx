'use client';

import { ChevronDown } from 'lucide-react';
import { HoardingFieldOption } from '@/lib/api/hoarding';

interface MetroPillarFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function MetroPillarForm({ formData, setFormData, materials, frameTypes }: MetroPillarFormProps) {
  return (
    <>
      <div className="p-4 bg-pink-50 dark:bg-pink-900/10 border border-pink-200 dark:border-pink-800 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🏛️</span>
          <div>
            <h4 className="font-medium text-foreground mb-1">Metro Pillar Ad Specifications</h4>
            <p className="text-sm text-muted-foreground">Configure metro pillar advertising parameters</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Pillar Location *
          </label>
          <div className="relative">
            <select
              value={formData.pillarLocation}
              onChange={(e) => setFormData({ ...formData, pillarLocation: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="platform">Platform Area</option>
              <option value="concourse">Concourse</option>
              <option value="entry">Entry/Exit</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Wrap Type *
          </label>
          <div className="relative">
            <select
              value={formData.wrapType}
              onChange={(e) => setFormData({ ...formData, wrapType: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="half">Half Pillar Wrap (180°)</option>
              <option value="full">Full Pillar Wrap (360°)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Number of Pillars in Package
          </label>
          <input
            type="number"
            value={formData.numberOfPillars}
            onChange={(e) => setFormData({ ...formData, numberOfPillars: Number(e.target.value) })}
            placeholder="e.g., 1"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Metro Line *
          </label>
          <input
            type="text"
            value={formData.metroLine}
            onChange={(e) => setFormData({ ...formData, metroLine: e.target.value })}
            placeholder="e.g., Purple Line, Blue Line"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-foreground mb-1">
            Metro Station Name *
          </label>
          <input
            type="text"
            value={formData.metroStationName}
            onChange={(e) => setFormData({ ...formData, metroStationName: e.target.value })}
            placeholder="e.g., MG Road Metro Station"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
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
