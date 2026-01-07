

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ChevronRight, Save, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CreateBillboardDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  { id: 1, title: 'Basic', subtitle: 'Information' },
  { id: 2, title: 'Specifications', subtitle: '& Media' },
  { id: 3, title: 'Location', subtitle: 'Details' },
  { id: 4, title: 'Pricing &', subtitle: 'Availability' },
  { id: 5, title: 'Photos &', subtitle: 'AR View' },
  { id: 6, title: 'Review &', subtitle: 'Publish' },
];

const PRIMARY_USE_OPTIONS = [
  'Film Advertising',
  'Product Marketing',
  'Events & Concerts',
  'Political Campaigns',
  'Public Service',
  'All Categories',
];

const SPECIAL_FEATURES = [
  'Premium Location',
  'High Traffic Area',
  'Landmark Proximity',
  'Multiple Viewing Angles',
  'Unobstructed View',
  '24/7 Visibility',
];

export function CreateBillboardDrawer({ isOpen, onClose }: CreateBillboardDrawerProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1
    billboardId: 'OOH-1240',
    name: '',
    description: '',
    ownershipType: 'company' as 'company' | 'partner',
    primaryUse: [] as string[],
    specialFeatures: [] as string[],
    status: 'available',
    availableFrom: '',
    // Step 2
    width: 40,
    height: 20,
    mediaType: 'hoarding',
    litType: 'non-lit',
    materialType: 'flex',
    frameType: 'steel',
    heightFromGround: 25,
    viewingDistance: 200,
    viewingAngle: '180',
    // Step 3
    streetAddress1: '',
    streetAddress2: '',
    areaLocality: '',
    landmarkReference: '',
    city: '',
    state: '',
    pinCode: '',
    latitude: 12.9716,
    longitude: 77.5946,
    areaType: '',
    vehicleCount: 100000,
    pedestrianCount: 50000,
    dailyImpressions: 250000,
    // Step 4
    pricePerDay: 5000,
    pricingTiers: [
      { days: 7, discount: 0 },
      { days: 15, discount: 3 },
      { days: 30, discount: 10 },
      { days: 60, discount: 15 },
      { days: 90, discount: 20 },
    ] as { days: number; discount: number }[],
    materialCostPerSqFt: 50,
    installationFee: 15000,
    installationType: 'standard',
    monthlyMaintenance: 3000,
    includeMaintenanceInPackage: false,
    minimumBookingDuration: '7',
    maximumBookingDuration: '365',
    // Step 5
    photoGuidelines: {
      highResolution: true,
      goodLighting: true,
      noObstructions: true,
      showsFullBillboard: true,
      contextVisible: true,
      multipleAngles: true,
    },
    enableARView: false,
  });

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleArrayItem = (field: 'primaryUse' | 'specialFeatures', item: string) => {
    setFormData(prev => {
      const current = prev[field];
      const updated = current.includes(item)
        ? current.filter(i => i !== item)
        : [...current, item];
      return { ...prev, [field]: updated };
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Billboard Identity */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Billboard Identity</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Billboard ID *
                  </label>
                  <input
                    type="text"
                    value={formData.billboardId}
                    onChange={(e) => setFormData({ ...formData, billboardId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <p className="text-xs text-primary mt-1">Auto-generated, editable</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Billboard Name/Title *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., MG Road Signal Point"
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <p className="text-xs text-primary mt-1">Use landmark/location name</p>
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe location, visibility, nearby landmarks..."
                  rows={3}
                  className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
                <p className="text-xs text-primary mt-1">500 characters remaining</p>
              </div>
            </div>

            {/* Ownership Details */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Ownership Details</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                    formData.ownershipType === 'company' 
                      ? "border-primary bg-primary" 
                      : "border-border"
                  )}>
                    {formData.ownershipType === 'company' && (
                      <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                    )}
                  </div>
                  <span className="text-sm text-foreground">Company Owned</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                    formData.ownershipType === 'partner' 
                      ? "border-primary bg-primary" 
                      : "border-border"
                  )}>
                    {formData.ownershipType === 'partner' && (
                      <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                    )}
                  </div>
                  <span className="text-sm text-foreground">Partner/Vendor</span>
                </label>
              </div>
            </div>

            {/* Billboard Category */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Billboard Category</h3>
              <p className="text-sm text-muted-foreground mb-3">Primary Use (select all that apply)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRIMARY_USE_OPTIONS.map((option) => (
                  <label key={option} className="flex items-center gap-3 cursor-pointer">
                    <div className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                      formData.primaryUse.includes(option)
                        ? "border-primary bg-primary"
                        : "border-border"
                    )}>
                      {formData.primaryUse.includes(option) && (
                        <Check className="w-3 h-3 text-primary-foreground" />
                      )}
                    </div>
                    <span className="text-sm text-foreground">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Special Features */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Special Features</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SPECIAL_FEATURES.map((feature) => (
                  <label key={feature} className="flex items-center gap-3 cursor-pointer">
                    <div className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                      formData.specialFeatures.includes(feature)
                        ? "border-primary bg-primary"
                        : "border-border"
                    )}>
                      {formData.specialFeatures.includes(feature) && (
                        <Check className="w-3 h-3 text-primary-foreground" />
                      )}
                    </div>
                    <span className="text-sm text-foreground">{feature}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Status */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Status</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Current Status *
                  </label>
                  <div className="relative">
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                    >
                      <option value="available">Available</option>
                      <option value="booked">Booked</option>
                      <option value="maintenance">Under Maintenance</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Available From *
                  </label>
                  <input
                    type="date"
                    value={formData.availableFrom}
                    onChange={(e) => setFormData({ ...formData, availableFrom: e.target.value })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Physical Dimensions */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Physical Dimensions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Width (feet) *
                  </label>
                  <input
                    type="number"
                    value={formData.width}
                    onChange={(e) => setFormData({ ...formData, width: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Height (feet) *
                  </label>
                  <input
                    type="number"
                    value={formData.height}
                    onChange={(e) => setFormData({ ...formData, height: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Total Area
                  </label>
                  <div className="px-4 py-2.5 bg-muted border border-border rounded-lg text-sm text-muted-foreground">
                    {formData.width * formData.height} sq ft
                  </div>
                </div>
              </div>
            </div>

            {/* Media Type */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Media Type *</h3>
              <p className="text-sm text-primary mb-3">Select the type of outdoor advertising media</p>
              <div className="relative">
                <select
                  value={formData.mediaType}
                  onChange={(e) => setFormData({ ...formData, mediaType: e.target.value })}
                  className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                >
                  <option value="hoarding">🪧 Hoarding (Traditional Billboard)</option>
                  <option value="led">📺 LED Screen</option>
                  <option value="unipole">🏗️ Unipole</option>
                  <option value="gantry">🌉 Gantry</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* LIT Type */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">LIT Type *</h3>
              <div className="space-y-3">
                {[
                  { value: 'non-lit', label: 'Non-LIT', desc: 'Daylight visibility only • Base price • Best for budget campaigns' },
                  { value: 'front-lit', label: 'Front LIT', desc: 'External lights illuminating front • Base + 30%' },
                  { value: 'back-lit', label: 'Back LIT', desc: 'Internal lighting (translucent material) • Base + 50%' },
                ].map((option) => (
                  <div
                    key={option.value}
                    onClick={() => setFormData({ ...formData, litType: option.value })}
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
                      <option value="flex">Flex</option>
                      <option value="vinyl">Vinyl</option>
                      <option value="metal">Metal</option>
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
                      <option value="steel">Steel Frame</option>
                      <option value="aluminum">Aluminum Frame</option>
                      <option value="wooden">Wooden Frame</option>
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
                    onChange={(e) => setFormData({ ...formData, heightFromGround: Number(e.target.value) })}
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
                    onChange={(e) => setFormData({ ...formData, viewingDistance: Number(e.target.value) })}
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
                      onChange={(e) => setFormData({ ...formData, viewingAngle: e.target.value })}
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
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Primary Address */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Primary Address</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Street Address Line 1 *
                  </label>
                  <input
                    type="text"
                    value={formData.streetAddress1}
                    onChange={(e) => setFormData({ ...formData, streetAddress1: e.target.value })}
                    placeholder="Enter street address"
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Street Address Line 2
                  </label>
                  <input
                    type="text"
                    value={formData.streetAddress2}
                    onChange={(e) => setFormData({ ...formData, streetAddress2: e.target.value })}
                    placeholder="Apartment, suite, etc. (optional)"
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Area/Locality *
                    </label>
                    <input
                      type="text"
                      value={formData.areaLocality}
                      onChange={(e) => setFormData({ ...formData, areaLocality: e.target.value })}
                      placeholder="e.g., MG Road"
                      className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Landmark Reference
                    </label>
                    <input
                      type="text"
                      value={formData.landmarkReference}
                      onChange={(e) => setFormData({ ...formData, landmarkReference: e.target.value })}
                      placeholder="e.g., Near Phoenix Mall"
                      className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      City *
                    </label>
                    <div className="relative">
                      <select
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                      >
                        <option value="">Select city</option>
                        <option value="bangalore">Bangalore</option>
                        <option value="mumbai">Mumbai</option>
                        <option value="delhi">Delhi</option>
                        <option value="chennai">Chennai</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      State *
                    </label>
                    <div className="relative">
                      <select
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                      >
                        <option value="">Select state</option>
                        <option value="karnataka">Karnataka</option>
                        <option value="maharashtra">Maharashtra</option>
                        <option value="delhi">Delhi</option>
                        <option value="tamil-nadu">Tamil Nadu</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      value={formData.pinCode}
                      onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                      placeholder="560001"
                      className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Geographic Coordinates */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Geographic Coordinates</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Latitude *
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Longitude *
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                  Auto-detect from Address
                </button>
                <button className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                  Pick on Map
                </button>
              </div>
            </div>

            {/* Location Context */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Location Context</h3>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Area Type *
                </label>
                <div className="relative">
                  <select
                    value={formData.areaType}
                    onChange={(e) => setFormData({ ...formData, areaType: e.target.value })}
                    className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                  >
                    <option value="">Select area type</option>
                    <option value="commercial">Commercial</option>
                    <option value="residential">Residential</option>
                    <option value="industrial">Industrial</option>
                    <option value="highway">Highway</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Traffic & Audience Data */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Traffic & Audience Data</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Vehicle Count/Day *
                  </label>
                  <input
                    type="number"
                    value={formData.vehicleCount}
                    onChange={(e) => setFormData({ ...formData, vehicleCount: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Pedestrian Count/Day
                  </label>
                  <input
                    type="number"
                    value={formData.pedestrianCount}
                    onChange={(e) => setFormData({ ...formData, pedestrianCount: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            {/* Total Impressions */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Total Impressions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Daily Impressions *
                  </label>
                  <input
                    type="number"
                    value={formData.dailyImpressions}
                    onChange={(e) => setFormData({ ...formData, dailyImpressions: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Monthly Impressions
                  </label>
                  <div className="px-4 py-2.5 bg-muted border border-border rounded-lg text-sm text-muted-foreground">
                    {(formData.dailyImpressions * 30).toLocaleString()} (approx)
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Yearly Impressions
                </label>
                <div className="px-4 py-2.5 bg-muted border border-border rounded-lg text-sm text-muted-foreground mb-2">
                  {(formData.dailyImpressions * 365).toLocaleString()} (approx)
                </div>
                <p className="text-xs text-primary">Formula: Vehicle count × Visibility factor × Dwell time</p>
              </div>
            </div>
          </motion.div>
        );

      case 4:
        const totalArea = formData.width * formData.height;
        const printingCost = totalArea * formData.materialCostPerSqFt;
        const get30DayTier = formData.pricingTiers.find(t => t.days === 30);
        const discount30Day = get30DayTier?.discount || 0;
        const discountedRate = formData.pricePerDay * (1 - discount30Day / 100);
        const baseRental30 = discountedRate * 30;
        const discountAmount = (formData.pricePerDay * 30) - baseRental30;
        const maintenance = formData.includeMaintenanceInPackage ? formData.monthlyMaintenance : 0;
        const subtotal = baseRental30 + printingCost + formData.installationFee + maintenance;
        const gst = subtotal * 0.18;
        const grandTotal = subtotal + gst;

        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Base Pricing */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Base Pricing</h3>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Price per Day (₹) *
                </label>
                <input
                  type="number"
                  value={formData.pricePerDay}
                  onChange={(e) => setFormData({ ...formData, pricePerDay: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded">Base rate for all tiers</span>
                  <span className="text-xs text-muted-foreground">Market rate: ₹4,800 - ₹5,500/day</span>
                </div>
              </div>
            </div>

            {/* Duration-based Pricing */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Duration-based Pricing</h3>
                <button
                  onClick={() => {
                    setFormData({
                      ...formData,
                      pricingTiers: [...formData.pricingTiers, { days: 0, discount: 0 }]
                    });
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  + Add Custom Tier
                </button>
              </div>
              <div className="border border-border rounded-lg overflow-hidden">
                <div className="grid grid-cols-5 gap-4 px-4 py-3 bg-secondary text-sm font-medium text-foreground">
                  <div>Days</div>
                  <div>Discount %</div>
                  <div>Rate/Day</div>
                  <div>Total Amount</div>
                  <div className="text-right">Actions</div>
                </div>
                {formData.pricingTiers.map((tier, index) => {
                  const discountedRate = formData.pricePerDay * (1 - tier.discount / 100);
                  const totalAmount = discountedRate * tier.days;
                  const savings = (formData.pricePerDay * tier.days) - totalAmount;
                  
                  return (
                    <div key={index} className="grid grid-cols-5 gap-4 px-4 py-3 border-t border-border items-center">
                      <div>
                        <input
                          type="number"
                          value={tier.days}
                          onChange={(e) => {
                            const newTiers = [...formData.pricingTiers];
                            newTiers[index] = { ...tier, days: Number(e.target.value) };
                            setFormData({ ...formData, pricingTiers: newTiers });
                          }}
                          className="w-20 px-3 py-1.5 bg-secondary border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={tier.discount}
                          onChange={(e) => {
                            const newTiers = [...formData.pricingTiers];
                            newTiers[index] = { ...tier, discount: Number(e.target.value) };
                            setFormData({ ...formData, pricingTiers: newTiers });
                          }}
                          className="w-16 px-3 py-1.5 bg-secondary border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <span className="text-muted-foreground">%</span>
                      </div>
                      <div>
                        <span className="text-primary font-medium">₹{discountedRate.toLocaleString()}</span>
                        {tier.discount > 0 && (
                          <span className="text-xs text-muted-foreground line-through ml-1">₹{formData.pricePerDay.toLocaleString()}</span>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold">₹{totalAmount.toLocaleString()}</span>
                        {savings > 0 && (
                          <span className="ml-2 px-2 py-0.5 bg-status-available/10 text-status-available text-xs rounded">
                            Save ₹{savings.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <button
                          onClick={() => {
                            const newTiers = formData.pricingTiers.filter((_, i) => i !== index);
                            setFormData({ ...formData, pricingTiers: newTiers });
                          }}
                          className="text-destructive hover:text-destructive/80 transition-colors"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 p-3 bg-primary/5 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <span className="text-primary font-medium">💡 How it works:</span> Rate/Day is automatically calculated as Base Rate × (1 - Discount%). Total Amount = Days × Discounted Rate/Day. Edit the discount percentage to offer better rates for longer bookings.
                </p>
              </div>
            </div>

            {/* Additional Charges */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Additional Charges</h3>
              
              {/* Printing Charges */}
              <div className="p-4 border border-border rounded-lg mb-4">
                <h4 className="font-medium text-foreground mb-3">Printing Charges</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Material Cost (₹/sq ft)
                    </label>
                    <input
                      type="number"
                      value={formData.materialCostPerSqFt}
                      onChange={(e) => setFormData({ ...formData, materialCostPerSqFt: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Total Printing Cost
                    </label>
                    <div className="flex items-center justify-between px-4 py-2.5 bg-muted border border-border rounded-lg text-sm">
                      <span>₹{printingCost.toLocaleString()}</span>
                      <span className="text-muted-foreground">({totalArea} sq ft)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Installation Charges */}
              <div className="p-4 border border-border rounded-lg mb-4">
                <h4 className="font-medium text-foreground mb-3">Installation Charges</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Base Installation Fee (₹)
                    </label>
                    <input
                      type="number"
                      value={formData.installationFee}
                      onChange={(e) => setFormData({ ...formData, installationFee: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Installation Type
                    </label>
                    <div className="relative">
                      <select
                        value={formData.installationType}
                        onChange={(e) => setFormData({ ...formData, installationType: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                      >
                        <option value="standard">Standard (₹15,000)</option>
                        <option value="express">Express (₹22,500)</option>
                        <option value="premium">Premium (₹30,000)</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Maintenance Charges */}
              <div className="p-4 border border-border rounded-lg">
                <h4 className="font-medium text-foreground mb-3">Maintenance Charges (Optional)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Monthly Maintenance (₹)
                    </label>
                    <input
                      type="number"
                      value={formData.monthlyMaintenance}
                      onChange={(e) => setFormData({ ...formData, monthlyMaintenance: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="flex items-center gap-2 py-2.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div 
                        onClick={() => setFormData({ ...formData, includeMaintenanceInPackage: !formData.includeMaintenanceInPackage })}
                        className={cn(
                          "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                          formData.includeMaintenanceInPackage
                            ? "border-primary bg-primary"
                            : "border-border"
                        )}
                      >
                        {formData.includeMaintenanceInPackage && (
                          <Check className="w-3 h-3 text-primary-foreground" />
                        )}
                      </div>
                      <span className="text-sm text-foreground">Include in package</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Total Cost Calculator */}
            <div className="p-4 border border-primary/20 rounded-lg bg-primary/5">
              <h4 className="flex items-center gap-2 font-semibold text-foreground mb-4">
                🧮 Total Cost Calculator (30 days example)
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Base rental (30 days @ ₹{discountedRate.toLocaleString()}/day)</span>
                  <span>₹{baseRental30.toLocaleString()}</span>
                </div>
                {discount30Day > 0 && (
                  <div className="flex justify-between text-status-available">
                    <span>Discount ({discount30Day}% off)</span>
                    <span>-₹{discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Printing ({totalArea} sq ft @ ₹{formData.materialCostPerSqFt}/sq ft)</span>
                  <span>₹{printingCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Installation</span>
                  <span>₹{formData.installationFee.toLocaleString()}</span>
                </div>
                {formData.includeMaintenanceInPackage && (
                  <div className="flex justify-between">
                    <span>Maintenance (1 month)</span>
                    <span>₹{formData.monthlyMaintenance.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-border pt-2 mt-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18%)</span>
                    <span>₹{gst.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex justify-between font-bold text-lg border-t border-border pt-2 mt-2">
                  <span>Grand Total</span>
                  <span className="text-primary">₹{grandTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Availability Management */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Availability Management</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Minimum Booking Duration
                  </label>
                  <div className="relative">
                    <select
                      value={formData.minimumBookingDuration}
                      onChange={(e) => setFormData({ ...formData, minimumBookingDuration: e.target.value })}
                      className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                    >
                      <option value="1">1 day</option>
                      <option value="7">7 days</option>
                      <option value="14">14 days</option>
                      <option value="30">30 days</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Maximum Booking Duration
                  </label>
                  <div className="relative">
                    <select
                      value={formData.maximumBookingDuration}
                      onChange={(e) => setFormData({ ...formData, maximumBookingDuration: e.target.value })}
                      className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                    >
                      <option value="90">90 days</option>
                      <option value="180">180 days</option>
                      <option value="365">365 days</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 5:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Primary Billboard Photos */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Primary Billboard Photos</h3>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <div className="text-4xl mb-3">📷</div>
                <p className="font-medium text-foreground mb-1">Drag and drop images here</p>
                <p className="text-sm text-muted-foreground mb-3">or click to browse</p>
                <button className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                  Choose Files
                </button>
                <p className="text-xs text-muted-foreground mt-3">
                  Recommended: 1920x1080px • JPG, PNG • Max 5MB per file
                </p>
              </div>
            </div>

            {/* Photo Guidelines */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Photo Guidelines</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'highResolution', label: 'High resolution (min 1280x720)' },
                  { key: 'goodLighting', label: 'Good lighting (no shadows/glare)' },
                  { key: 'noObstructions', label: 'No obstructions in frame' },
                  { key: 'showsFullBillboard', label: 'Shows full billboard' },
                  { key: 'contextVisible', label: 'Context/surroundings visible' },
                  { key: 'multipleAngles', label: 'Multiple angles provided' },
                ].map((guideline) => (
                  <label key={guideline.key} className="flex items-center gap-3 cursor-pointer">
                    <div className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                      formData.photoGuidelines[guideline.key as keyof typeof formData.photoGuidelines]
                        ? "border-primary bg-primary"
                        : "border-border"
                    )}>
                      {formData.photoGuidelines[guideline.key as keyof typeof formData.photoGuidelines] && (
                        <Check className="w-3 h-3 text-primary-foreground" />
                      )}
                    </div>
                    <span className="text-sm text-foreground">{guideline.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* AR View Setup */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">AR View Setup</h3>
              <label className="flex items-center gap-3 cursor-pointer mb-4">
                <div 
                  onClick={() => setFormData({ ...formData, enableARView: !formData.enableARView })}
                  className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                    formData.enableARView
                      ? "border-primary bg-primary"
                      : "border-border"
                  )}
                >
                  {formData.enableARView && (
                    <Check className="w-3 h-3 text-primary-foreground" />
                  )}
                </div>
                <span className="text-sm font-medium text-foreground">Enable AR View feature</span>
              </label>

              <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                <h4 className="flex items-center gap-2 font-medium text-foreground mb-2">
                  📱 AR View Benefits
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1.5">
                  <li>• Clients can visualize their creative in real location</li>
                  <li>• Increases booking conversion by 65%</li>
                  <li>• Provides immersive preview experience</li>
                  <li>• Reduces site visit requirements</li>
                </ul>
              </div>
            </div>

            {/* Video Tour */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Video Tour (Optional)</h3>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <div className="text-4xl mb-3">🎥</div>
                <p className="font-medium text-foreground mb-1">Upload a video walkthrough or 360° view</p>
                <button className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors mt-3">
                  Upload Video
                </button>
                <p className="text-xs text-muted-foreground mt-3">
                  MP4, MOV • Max 100MB • Recommended: 30-60 seconds
                </p>
              </div>
            </div>
          </motion.div>
        );

      case 6:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="p-6 bg-status-available/10 rounded-lg border border-status-available/20 text-center">
              <div className="text-4xl mb-3">✅</div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Publish</h3>
              <p className="text-sm text-muted-foreground">
                Review your billboard details and publish when ready
              </p>
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <div className="p-4 border border-border rounded-lg">
                <h4 className="font-medium text-foreground mb-2">Billboard Details</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <span className="text-muted-foreground">ID:</span>
                  <span className="text-foreground">{formData.billboardId}</span>
                  <span className="text-muted-foreground">Name:</span>
                  <span className="text-foreground">{formData.name || 'Not set'}</span>
                  <span className="text-muted-foreground">Size:</span>
                  <span className="text-foreground">{formData.width} × {formData.height} ft</span>
                  <span className="text-muted-foreground">Type:</span>
                  <span className="text-foreground capitalize">{formData.mediaType}</span>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <h4 className="font-medium text-foreground mb-2">Location</h4>
                <p className="text-sm text-muted-foreground">
                  {formData.streetAddress1 || 'Address not set'}{formData.city && `, ${formData.city}`}
                </p>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <h4 className="font-medium text-foreground mb-2">Pricing</h4>
                <p className="text-sm">
                  <span className="text-muted-foreground">Base Rate: </span>
                  <span className="text-foreground font-medium">₹{formData.pricePerDay.toLocaleString()}/day</span>
                </p>
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[95vw] sm:max-w-[90vw] md:max-w-3xl lg:max-w-4xl xl:max-w-5xl bg-card border-l border-border shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 sm:p-6 border-b border-border flex-shrink-0">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">Add New Billboard</h2>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">Fill in the details to add a new billboard to your inventory</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            {/* Progress Steps */}
            <div className="px-3 sm:px-6 py-3 sm:py-4 bg-secondary/50 border-b border-border flex-shrink-0 overflow-x-auto">
              <div className="flex items-center justify-between min-w-max sm:min-w-0 gap-1 sm:gap-0">
                {STEPS.map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-semibold text-xs sm:text-sm transition-colors",
                        currentStep > step.id
                          ? "bg-status-available text-primary-foreground"
                          : currentStep === step.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary border-2 border-border text-muted-foreground"
                      )}>
                        {currentStep > step.id ? (
                          <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                        ) : (
                          step.id
                        )}
                      </div>
                      <div className="text-center mt-1.5 sm:mt-2 max-w-[60px] sm:max-w-[80px] md:max-w-none">
                        <p className={cn(
                          "text-[10px] sm:text-xs font-medium leading-tight",
                          currentStep === step.id ? "text-primary" : "text-muted-foreground"
                        )}>
                          {step.title}
                        </p>
                        <p className={cn(
                          "text-[10px] sm:text-xs leading-tight hidden sm:block",
                          currentStep === step.id ? "text-primary" : "text-muted-foreground"
                        )}>
                          {step.subtitle}
                        </p>
                      </div>
                    </div>
                    {index < STEPS.length - 1 && (
                      <div className={cn(
                        "w-6 sm:w-10 md:w-16 lg:w-20 h-0.5 mx-1 sm:mx-2 mt-[-20px] sm:mt-[-24px]",
                        currentStep > step.id ? "bg-status-available" : "bg-border"
                      )} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Form Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
              <AnimatePresence mode="wait">
                {renderStepContent()}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-t border-border flex-shrink-0 bg-card gap-3">
              <button className="flex items-center gap-2 px-3 sm:px-4 py-2 border border-border rounded-lg text-xs sm:text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                <Save className="w-4 h-4" />
                <span className="hidden sm:inline">Save Draft</span>
                <span className="sm:hidden">Save</span>
              </button>
              <div className="flex items-center gap-2 sm:gap-3">
                {currentStep > 1 && (
                  <button
                    onClick={handlePrevious}
                    className="px-4 sm:px-6 py-2 sm:py-2.5 border border-border rounded-lg text-xs sm:text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                  >
                    Previous
                  </button>
                )}
                <button
                  onClick={handleNext}
                  className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 bg-status-available text-primary-foreground rounded-lg text-xs sm:text-sm font-medium hover:bg-status-available/90 transition-colors"
                >
                  {currentStep === 6 ? 'Publish Billboard' : 'Next'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
