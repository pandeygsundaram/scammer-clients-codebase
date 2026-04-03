'use client';

import { ChevronDown } from 'lucide-react';
import { HoardingFieldOption } from '@/lib/api/hoarding';

interface SkyWalkFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function SkyWalkForm({ formData, setFormData, materials, frameTypes }: SkyWalkFormProps) {
  return (
    <>
      <div className="p-4 bg-teal-50 dark:bg-teal-900/10 border border-teal-200 dark:border-teal-800 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🌉</span>
          <div>
            <h4 className="font-medium text-foreground mb-1">Sky Walk Specifications</h4>
            <p className="text-sm text-muted-foreground">Configure sky walk advertising parameters</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Position *
          </label>
          <div className="relative">
            <select
              value={formData.skyWalkPosition}
              onChange={(e) => setFormData({ ...formData, skyWalkPosition: e.target.value })}
              className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
            >
              <option value="side_panels">Side Panels</option>
              <option value="overhead">Overhead</option>
              <option value="railing">Railing Mounted</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Pedestrian Flow (per hour) *
          </label>
          <input
            type="number"
            value={formData.pedestrianFlowPerHour}
            onChange={(e) => setFormData({ ...formData, pedestrianFlowPerHour: Number(e.target.value) })}
            placeholder="e.g., 5000"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Walkway Width (feet) *
          </label>
          <input
            type="number"
            value={formData.walkwayWidth}
            onChange={(e) => setFormData({ ...formData, walkwayWidth: Number(e.target.value) })}
            placeholder="e.g., 15"
            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Walkway Length (feet)
          </label>
          <input
            type="number"
            value={formData.walkwayLength}
            onChange={(e) => setFormData({ ...formData, walkwayLength: Number(e.target.value) })}
            placeholder="e.g., 200"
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
