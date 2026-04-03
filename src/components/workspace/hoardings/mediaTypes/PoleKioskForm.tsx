'use client';

import { ChevronDown } from 'lucide-react';
import { HoardingFieldOption } from '@/lib/api/hoarding';

interface PoleKioskFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function PoleKioskForm({ formData, setFormData, materials, frameTypes }: PoleKioskFormProps) {
  return (
    <>
      <div className="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📍</span>
          <div>
            <h4 className="font-medium text-foreground mb-1">Pole Kiosk Specifications</h4>
            <p className="text-sm text-muted-foreground">Configure pole kiosk parameters</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Pole Height (feet) *
          </label>
          <input
            type="number"
            value={formData.poleHeight}
            onChange={(e) => setFormData({ ...formData, poleHeight: Number(e.target.value) })}
            placeholder="e.g., 20"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Kiosk Size *
          </label>
          <div className="relative">
            <select
              value={formData.kioskSize}
              onChange={(e) => setFormData({ ...formData, kioskSize: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="small">Small (4x6 ft)</option>
              <option value="medium">Medium (6x8 ft)</option>
              <option value="large">Large (8x10 ft)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Number of Faces *
          </label>
          <div className="relative">
            <select
              value={formData.numberOfFaces}
              onChange={(e) => setFormData({ ...formData, numberOfFaces: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="1">1 Face (Single-sided)</option>
              <option value="2">2 Faces (Double-sided)</option>
              <option value="3">3 Faces (Tri-sided)</option>
              <option value="4">4 Faces (Quad-sided)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Rotation Capability *
          </label>
          <div className="relative">
            <select
              value={formData.rotationCapability}
              onChange={(e) => setFormData({ ...formData, rotationCapability: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="static">Static (Fixed)</option>
              <option value="rotatable">Rotatable (360°)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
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
