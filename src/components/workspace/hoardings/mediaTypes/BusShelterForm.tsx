'use client';

import { ChevronDown } from 'lucide-react';
import { HoardingFieldOption } from '@/lib/api/hoarding';

interface BusShelterFormProps {
  formData: any;
  setFormData: (data: any) => void;
  shelterTypes: HoardingFieldOption[];
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function BusShelterForm({ formData, setFormData, shelterTypes, materials, frameTypes }: BusShelterFormProps) {
  return (
    <>
      <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🚏</span>
          <div>
            <h4 className="font-medium text-foreground mb-1">Bus Shelter Specifications</h4>
            <p className="text-sm text-muted-foreground">Configure bus shelter specific parameters</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Number of Panels *
          </label>
          <div className="relative">
            <select
              value={formData.numberOfPanels}
              onChange={(e) => setFormData({ ...formData, numberOfPanels: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="single">Single Panel (1-sided)</option>
              <option value="double">Double Panel (2-sided)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Panel Orientation *
          </label>
          <div className="relative">
            <select
              value={formData.panelOrientation}
              onChange={(e) => setFormData({ ...formData, panelOrientation: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="vertical">Vertical (Portrait)</option>
              <option value="horizontal">Horizontal (Landscape)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Shelter Type *
          </label>
          <div className="relative">
            <select
              value={formData.shelterType}
              onChange={(e) => setFormData({ ...formData, shelterType: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="">Select shelter type</option>
              {shelterTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Illumination Type *
          </label>
          <div className="relative">
            <select
              value={formData.illuminationType}
              onChange={(e) => setFormData({ ...formData, illuminationType: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="backlit">Backlit Panel</option>
              <option value="frontlit">Frontlit Panel</option>
              <option value="non_lit">Non-lit Panel</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Seating Capacity
          </label>
          <input
            type="number"
            value={formData.seatingCapacity}
            onChange={(e) => setFormData({ ...formData, seatingCapacity: Number(e.target.value) })}
            placeholder="e.g., 10"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Number of Bus Routes
          </label>
          <input
            type="number"
            value={formData.numberOfBusRoutes}
            onChange={(e) => setFormData({ ...formData, numberOfBusRoutes: Number(e.target.value) })}
            placeholder="e.g., 5"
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
