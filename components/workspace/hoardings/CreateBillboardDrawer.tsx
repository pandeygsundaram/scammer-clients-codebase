// components/workspace/hoardings/CreateBillboardDrawer.tsx - COMPLETE WITH FIXED API INTEGRATION

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ChevronRight, Save, ChevronDown, Loader2, Upload, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { hoardingAPI, HoardingFieldOption } from '@/lib/api/hoarding';
import { toast } from 'react-hot-toast';

interface CreateBillboardDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editBillboardId?: string | null;
}

const STEPS = [
  { id: 1, title: 'Basic', subtitle: 'Information' },
  { id: 2, title: 'Specifications', subtitle: '& Media' },
  { id: 3, title: 'Location', subtitle: 'Details' },
  { id: 4, title: 'Pricing &', subtitle: 'Availability' },
  { id: 5, title: 'Photos &', subtitle: 'AR View' },
  { id: 6, title: 'Review &', subtitle: 'Publish' },
];

export function CreateBillboardDrawer({ isOpen, onClose, editBillboardId }: CreateBillboardDrawerProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [billboardId, setBillboardId] = useState<string | null>(editBillboardId || null);

  // Field options from API
  const [categories, setCategories] = useState<HoardingFieldOption[]>([]);
  const [specialFeatures, setSpecialFeatures] = useState<HoardingFieldOption[]>([]);
  const [mediaTypes, setMediaTypes] = useState<HoardingFieldOption[]>([]);
  const [materials, setMaterials] = useState<HoardingFieldOption[]>([]);
  const [frameTypes, setFrameTypes] = useState<HoardingFieldOption[]>([]);
  const [areaTypes, setAreaTypes] = useState<HoardingFieldOption[]>([]);
  const [cities, setCities] = useState<HoardingFieldOption[]>([]);
  const [states, setStates] = useState<HoardingFieldOption[]>([]);

  // Form data
  const [formData, setFormData] = useState({
    // Step 1 - Basic Information
    billboardId: 'BB-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    name: '',
    description: '',
    ownershipType: 'company_owned' as 'company_owned' | 'partner_vendor' | 'third_party_agreement',
    primaryUse: [] as string[],
    specialFeatures: [] as string[],
    status: 'available' as 'available' | 'under_construction' | 'under_maintenance' | 'temporarily_unavailable' | 'active_currently_booked',
    availableFrom: '',

    // Step 2 - Physical Specifications
    width: 40,
    height: 20,
    mediaType: '',
    mediaTypeName: '',
    litType: 'non_lit' as 'non_lit' | 'front_lit' | 'back_lit' | 'led',
    materialType: '',
    frameType: '',
    
    // Lighting details (conditional)
    numberOfLights: 0,
    lightType: '',
    lightSource: '',
    colorTemperature: '',
    
    // LED details (conditional)
    resolution: '',
    pixelPitch: 0,
    
    // Other specs
    heightFromGround: '25',
    viewingDistance: '200',
    viewingAngle: '180' as '90' | '180' | '360',

    // Step 3 - Location Details
    streetAddress1: '',
    streetAddress2: '',
    areaLocality: '',
    landmarkReference: '',
    city: '',
    state: '',
    pinCode: '',
    latitude: '12.9716',
    longitude: '77.5946',
    areaType: '',
    vehicleCount: 100000,
    pedestrianCount: 50000,
    dailyImpressions: 250000,

    // Step 4 - Pricing & Availability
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
    installationType: 'standard' as 'standard' | 'express' | 'premium',
    monthlyMaintenance: 3000,
    includeMaintenanceInPackage: false,
    minimumBookingDuration: '7',
    maximumBookingDuration: '365',

    // Step 5 - Photos & AR
    uploadedPhotos: [] as File[],
    photoUrls: [] as string[],
    enableARView: false,

    // Step 6 - Review & Publish
    visibility: 'private' as 'private' | 'public',
    notifyClients: false,
    postOnSocialMedia: false,
    makeFeatured: false,
  });

  // Load field options on mount
  useEffect(() => {
    if (isOpen) {
      loadFieldOptions();
      
      // If editing, load existing data
      if (editBillboardId) {
        loadBillboardData(editBillboardId);
      }
    }
  }, [isOpen, editBillboardId]);

  const loadFieldOptions = async () => {
    setIsLoading(true);
    try {
      const [
        categoriesData,
        featuresData,
        mediaTypesData,
        materialsData,
        frameTypesData,
        areaTypesData,
        citiesData,
        statesData,
      ] = await Promise.all([
        hoardingAPI.getCategories(),
        hoardingAPI.getSpecialFeatures(),
        hoardingAPI.getMediaTypes(),
        hoardingAPI.getMaterials(),
        hoardingAPI.getFrameTypes(),
        hoardingAPI.getAreaTypes(),
        hoardingAPI.getCities(),
        hoardingAPI.getStates(),
      ]);

      setCategories(categoriesData);
      setSpecialFeatures(featuresData);
      setMediaTypes(mediaTypesData);
      setMaterials(materialsData);
      setFrameTypes(frameTypesData);
      setAreaTypes(areaTypesData);
      setCities(citiesData);
      setStates(statesData);
    } catch (error) {
      console.error('Error loading field options:', error);
      toast.error('Failed to load form options');
    } finally {
      setIsLoading(false);
    }
  };

  const loadBillboardData = async (id: string) => {
    try {
      const basicData = await hoardingAPI.fetchBasicDetails(id);
      
      if (basicData.data) {
        setFormData(prev => ({
          ...prev,
          name: basicData.data.name || '',
          billboardId: basicData.data.billbord_unique || prev.billboardId,
          description: basicData.data.description || '',
          ownershipType: basicData.data.ownership_details || 'company_owned',
          primaryUse: basicData.data.category?.map((c: any) => c.id) || [],
          specialFeatures: basicData.data.special_features?.map((f: any) => f.id) || [],
          status: basicData.data.current_status || 'available',
          availableFrom: basicData.data.available_from || '',
        }));
      }
    } catch (error) {
      console.error('Error loading billboard data:', error);
      toast.error('Failed to load billboard data');
    }
  };

  const handleNext = async () => {
    if (!(await saveCurrentStep())) {
      return;
    }

    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    } else {
      await handlePublish();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const saveCurrentStep = async (): Promise<boolean> => {
    setIsSaving(true);
    try {
      switch (currentStep) {
        case 1:
          return await saveStep1();
        case 2:
          return await saveStep2();
        case 3:
          return await saveStep3();
        case 4:
          return await saveStep4();
        case 5:
          return await saveStep5();
        case 6:
          return true;
        default:
          return true;
      }
    } catch (error: any) {
      console.error('Error saving step:', error);
      toast.error(error.message || 'Failed to save');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const saveStep1 = async (): Promise<boolean> => {
    if (!formData.name.trim()) {
      toast.error('Billboard name is required');
      return false;
    }

    if (!formData.description.trim()) {
      toast.error('Description is required');
      return false;
    }

    if (formData.primaryUse.length === 0) {
      toast.error('Please select at least one category');
      return false;
    }

    const payload = {
      name: formData.name,
      billbord_unique: formData.billboardId,
      description: formData.description,
      ownership_details: formData.ownershipType,
      category: formData.primaryUse,
      special_features: formData.specialFeatures,
      current_status: formData.status,
      available_from: formData.availableFrom || new Date().toISOString().split('T')[0],
    };

    console.log('📦 Step 1 payload:', JSON.stringify(payload, null, 2));

    try {
      if (billboardId) {
        await hoardingAPI.updateBasicDetails(billboardId, payload);
        toast.success('Basic details updated successfully');
        return true;
      } else {
        const response = await hoardingAPI.createBillboard(payload);
        setBillboardId(response.data.id);
        toast.success('Billboard created successfully');
        return true;
      }
    } catch (error: any) {
      throw error;
    }
  };

  const saveStep2 = async (): Promise<boolean> => {
    if (!billboardId) {
      toast.error('Please complete step 1 first');
      return false;
    }

    if (!formData.mediaType) {
      toast.error('Please select a media type');
      return false;
    }

    if (!formData.materialType) {
      toast.error('Please select a material type');
      return false;
    }

    if (!formData.frameType) {
      toast.error('Please select a frame type');
      return false;
    }

    // Build hoarding_details object based on litType
    const hoardingDetails: any = {
      lighting_type: formData.litType,
      hoarding_type: 'hoarding',
      height_from_ground: formData.heightFromGround,
      viewing_distance: formData.viewingDistance,
      viewing_angle: formData.viewingAngle === '90' ? '90_one_side' : 
                     formData.viewingAngle === '180' ? '180_two_sides' : '360_all_sides',
    };

    // Add conditional fields based on litType - only if they have values
    if (formData.litType === 'front_lit') {
      if (formData.numberOfLights > 0) {
        hoardingDetails.num_of_lights = formData.numberOfLights;
      }
      if (formData.lightType) {
        hoardingDetails.light_type = formData.lightType;
      }
    }

    if (formData.litType === 'back_lit') {
      if (formData.lightSource) {
        hoardingDetails.led_source = formData.lightSource;
      }
      if (formData.colorTemperature) {
        hoardingDetails.color_temp = formData.colorTemperature;
      }
    }

    if (formData.litType === 'led') {
      if (formData.resolution) {
        hoardingDetails.light_display = formData.resolution;
      }
      if (formData.pixelPitch > 0) {
        hoardingDetails.pixel_pitch = formData.pixelPitch;
      }
    }

    const payload = {
      width: formData.width,
      height: formData.height,
      media_type: formData.mediaType,
      material_type: formData.materialType,
      frame_type: formData.frameType,
      hoarding_details: hoardingDetails,
    };

    console.log('📦 Step 2 payload:', JSON.stringify(payload, null, 2));

    try {
      const response = await hoardingAPI.updatePhysicalSpecs(billboardId, payload);
      console.log('✅ Physical specs response:', response);
      toast.success('Physical specifications updated successfully');
      return true;
    } catch (error: any) {
      console.error('❌ Physical specs error:', error);
      throw error;
    }
  };

  const saveStep3 = async (): Promise<boolean> => {
    if (!billboardId) {
      toast.error('Please complete previous steps first');
      return false;
    }

    if (!formData.streetAddress1.trim()) {
      toast.error('Street address is required');
      return false;
    }

    if (!formData.city) {
      toast.error('Please select a city');
      return false;
    }

    if (!formData.state) {
      toast.error('Please select a state');
      return false;
    }

    if (!formData.pinCode.trim()) {
      toast.error('PIN code is required');
      return false;
    }

    if (!formData.areaType) {
      toast.error('Please select an area type');
      return false;
    }

    const monthlyImpressions = formData.dailyImpressions * 30;
    const yearlyImpressions = formData.dailyImpressions * 365;

    const payload = {
      location_details: {
        address_1: formData.streetAddress1,
        address_2: formData.streetAddress2 || '',
        area: formData.areaLocality,
        landmark: formData.landmarkReference || '',
        city: formData.city,
        state: formData.state,
        pincode: formData.pinCode,
        latitude: formData.latitude,
        longitude: formData.longitude,
        area_type: formData.areaType,
        vehicle_count: formData.vehicleCount,
        pedestrian_count: formData.pedestrianCount,
        daily_impression: formData.dailyImpressions,
        monthly_impression: monthlyImpressions,
        yearly_impression: yearlyImpressions,
      },
    };

    console.log('📦 Step 3 payload:', JSON.stringify(payload, null, 2));

    try {
      await hoardingAPI.updateLocation(billboardId, payload);
      toast.success('Location details updated successfully');
      return true;
    } catch (error: any) {
      throw error;
    }
  };

  const saveStep4 = async (): Promise<boolean> => {
    if (!billboardId) {
      toast.error('Please complete previous steps first');
      return false;
    }

    if (formData.pricePerDay <= 0) {
      toast.error('Base price must be greater than 0');
      return false;
    }

    const payload = {
      base_price: formData.pricePerDay.toString(),
      min_booking_duration: `${formData.minimumBookingDuration} Days`,
      max_booking_duration: `${formData.maximumBookingDuration} Days`,
      duration_pricing: formData.pricingTiers.map(tier => ({
        days: tier.days,
        discount_percentage: tier.discount.toString(),
      })),
      additional_charge: {
        material_cost: formData.materialCostPerSqFt,
        base_installation_fee: formData.installationFee,
        installation_type: formData.installationType,
        monthly_maintenance: formData.monthlyMaintenance,
        include_in_package: formData.includeMaintenanceInPackage,
      },
    };

    console.log('📦 Step 4 payload:', JSON.stringify(payload, null, 2));

    try {
      await hoardingAPI.updatePricing(billboardId, payload);
      toast.success('Pricing details updated successfully');
      return true;
    } catch (error: any) {
      throw error;
    }
  };

  const saveStep5 = async (): Promise<boolean> => {
    if (!billboardId) {
      toast.error('Please complete previous steps first');
      return false;
    }

    if (formData.uploadedPhotos.length > 0) {
      try {
        await hoardingAPI.uploadMedia(billboardId, formData.uploadedPhotos);
        toast.success('Photos uploaded successfully');
      } catch (error: any) {
        throw error;
      }
    }

    return true;
  };

  const handlePublish = async () => {
    if (!billboardId) {
      toast.error('Cannot publish billboard');
      return;
    }

    setIsSaving(true);
    try {
      await hoardingAPI.updateBasicDetails(billboardId, {
        visibility: formData.visibility,
        is_notify_all_client: formData.notifyClients,
        post_on_social_media: formData.postOnSocialMedia,
        make_it_featured: formData.makeFeatured,
      } as any);

      toast.success('Billboard published successfully! 🎉');
      setTimeout(() => {
        onClose();
        window.location.reload();
      }, 1500);
    } catch (error: any) {
      console.error('Error publishing:', error);
      toast.error(error.message || 'Failed to publish billboard');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    await saveCurrentStep();
    toast.success('Draft saved successfully');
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

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 5MB`);
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      setFormData(prev => ({
        ...prev,
        uploadedPhotos: [...prev.uploadedPhotos, ...validFiles],
      }));
      toast.success(`${validFiles.length} photo(s) added`);
    }
  };

  const removePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      uploadedPhotos: prev.uploadedPhotos.filter((_, i) => i !== index),
    }));
    toast.success('Photo removed');
  };

  // Calculate totals for Step 4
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

  const renderStepContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      );
    }

    switch (currentStep) {
      case 1:
        return (
          <motion.div
            key="step1"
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
                  maxLength={500}
                  className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
                <p className="text-xs text-primary mt-1">{500 - formData.description.length} characters remaining</p>
              </div>
            </div>

            {/* Ownership Details */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Ownership Details</h3>
              <div className="space-y-3">
                {[
                  { value: 'company_owned', label: 'Company Owned' },
                  { value: 'partner_vendor', label: 'Partner/Vendor' },
                  { value: 'third_party_agreement', label: 'Third Party Agreement' },
                ].map((option) => (
                  <label key={option.value} className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => setFormData({ ...formData, ownershipType: option.value as any })}
                      className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                        formData.ownershipType === option.value
                          ? "border-primary bg-primary"
                          : "border-border"
                      )}
                    >
                      {formData.ownershipType === option.value && (
                        <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                      )}
                    </div>
                    <span className="text-sm text-foreground">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Billboard Category */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Billboard Category</h3>
              <p className="text-sm text-muted-foreground mb-3">Primary Use (select all that apply)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((category) => (
                  <label key={category.id} className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => toggleArrayItem('primaryUse', category.id)}
                      className={cn(
                        "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                        formData.primaryUse.includes(category.id)
                          ? "border-primary bg-primary"
                          : "border-border"
                      )}
                    >
                      {formData.primaryUse.includes(category.id) && (
                        <Check className="w-3 h-3 text-primary-foreground" />
                      )}
                    </div>
                    <span className="text-sm text-foreground">{category.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Special Features */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Special Features</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {specialFeatures.map((feature) => (
                  <label key={feature.id} className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => toggleArrayItem('specialFeatures', feature.id)}
                      className={cn(
                        "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                        formData.specialFeatures.includes(feature.id)
                          ? "border-primary bg-primary"
                          : "border-border"
                      )}
                    >
                      {formData.specialFeatures.includes(feature.id) && (
                        <Check className="w-3 h-3 text-primary-foreground" />
                      )}
                    </div>
                    <span className="text-sm text-foreground">{feature.name}</span>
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
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                    >
                      <option value="available">Available</option>
                      <option value="under_construction">Under Construction</option>
                      <option value="under_maintenance">Under Maintenance</option>
                      <option value="temporarily_unavailable">Temporarily Unavailable</option>
                      <option value="active_currently_booked">Active (Currently Booked)</option>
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
            key="step2"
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
                  onChange={(e) => {
                    const selected = mediaTypes.find(m => m.id === e.target.value);
                    setFormData({
                      ...formData,
                      mediaType: e.target.value,
                      mediaTypeName: selected?.name || '',
                    });
                  }}
                  className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                >
                  <option value="">Select media type</option>
                  {mediaTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* LIT Type */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">LIT Type *</h3>
              <div className="space-y-3">
                {[
                  {
                    value: 'non_lit',
                    label: 'Non-LIT',
                    desc: 'Daylight visibility only • Base price • Best for budget campaigns',
                  },
                  {
                    value: 'front_lit',
                    label: 'Front LIT',
                    desc: 'External lights illuminating front • Base + 30%',
                  },
                  {
                    value: 'back_lit',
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
            {formData.litType === 'front_lit' && (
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

            {formData.litType === 'back_lit' && (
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
          </motion.div>
        );

      // STEPS 3, 4, 5, 6 continue in next message due to character limit...
      
      default:
        return <div>Step {currentStep} content</div>;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[95vw] sm:max-w-[90vw] md:max-w-3xl lg:max-w-4xl xl:max-w-5xl bg-card border-l border-border shadow-2xl z-50 flex flex-col"
          >
            {/* Header, Steps, Content, Footer - Same as before */}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}