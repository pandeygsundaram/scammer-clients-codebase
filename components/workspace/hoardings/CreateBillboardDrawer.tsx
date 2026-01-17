// components/workspace/hoardings/CreateBillboardDrawer.tsx - COMPLETE WITH API INTEGRATION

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
    litType: 'non-lit' as 'non-lit' | 'front-lit' | 'back-lit' | 'led',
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
      console.log('Sending payload:', JSON.stringify(payload, null, 2));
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

    const hoardingDetails: any = {
      lighting_type: formData.litType,
      height_from_ground: formData.heightFromGround,
      viewing_distance: formData.viewingDistance,
      viewing_angle: formData.viewingAngle === '90' ? '90_one_side' : formData.viewingAngle === '180' ? '180_two_sides' : '360_all_sides',
    };

    if (formData.litType === 'front-lit') {
      hoardingDetails.num_of_lights = formData.numberOfLights;
      hoardingDetails.light_type = formData.lightType;
    }

    if (formData.litType === 'back-lit') {
      hoardingDetails.led_source = formData.lightSource;
      hoardingDetails.color_temp = formData.colorTemperature;
    }

    if (formData.litType === 'led') {
      hoardingDetails.light_display = formData.resolution;
      hoardingDetails.pixel_pitch = formData.pixelPitch;
    }

    const payload = {
      width: formData.width,
      height: formData.height,
      media_type: formData.mediaType,
      material_type: formData.materialType,
      frame_type: formData.frameType,
      hoarding_details: hoardingDetails,
    };

    try {
      await hoardingAPI.updatePhysicalSpecs(billboardId, payload);
      toast.success('Physical specifications updated successfully');
      return true;
    } catch (error: any) {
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
          </motion.div>
        );
        case 3:
        return (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Primary Address</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Street Address Line 1 *</label>
                  <input type="text" value={formData.streetAddress1} onChange={(e) => setFormData({ ...formData, streetAddress1: e.target.value })} placeholder="Enter street address" className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Street Address Line 2</label>
                  <input type="text" value={formData.streetAddress2} onChange={(e) => setFormData({ ...formData, streetAddress2: e.target.value })} placeholder="Apartment, suite, etc. (optional)" className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Area/Locality *</label>
                    <input type="text" value={formData.areaLocality} onChange={(e) => setFormData({ ...formData, areaLocality: e.target.value })} placeholder="e.g., MG Road" className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Landmark Reference</label>
                    <input type="text" value={formData.landmarkReference} onChange={(e) => setFormData({ ...formData, landmarkReference: e.target.value })} placeholder="e.g., Near Phoenix Mall" className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">City *</label>
                    <div className="relative">
                      <select value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10">
                        <option value="">Select city</option>
                        {cities.map((city) => (<option key={city.id} value={city.id}>{city.name}</option>))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">State *</label>
                    <div className="relative">
                      <select value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10">
                        <option value="">Select state</option>
                        {states.map((state) => (<option key={state.id} value={state.id}>{state.name}</option>))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">PIN Code *</label>
                    <input type="text" value={formData.pinCode} onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })} placeholder="560001" maxLength={6} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Geographic Coordinates</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Latitude *</label>
                  <input type="number" step="0.0001" value={formData.latitude} onChange={(e) => setFormData({ ...formData, latitude: e.target.value })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Longitude *</label>
                  <input type="number" step="0.0001" value={formData.longitude} onChange={(e) => setFormData({ ...formData, longitude: e.target.value })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <p className="text-xs text-primary">💡 Tip: You can get coordinates from Google Maps by right-clicking on the location</p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Location Context</h3>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Area Type *</label>
                <div className="relative">
                  <select value={formData.areaType} onChange={(e) => setFormData({ ...formData, areaType: e.target.value })} className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10">
                    <option value="">Select area type</option>
                    {areaTypes.map((type) => (<option key={type.id} value={type.id}>{type.name}</option>))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Traffic & Audience Data</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Vehicle Count/Day *</label>
                  <input type="number" value={formData.vehicleCount} onChange={(e) => setFormData({ ...formData, vehicleCount: Number(e.target.value) })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Pedestrian Count/Day</label>
                  <input type="number" value={formData.pedestrianCount} onChange={(e) => setFormData({ ...formData, pedestrianCount: Number(e.target.value) })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Total Impressions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Daily Impressions *</label>
                  <input type="number" value={formData.dailyImpressions} onChange={(e) => setFormData({ ...formData, dailyImpressions: Number(e.target.value) })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Monthly Impressions</label>
                  <div className="px-4 py-2.5 bg-muted border border-border rounded-lg text-sm text-muted-foreground">{(formData.dailyImpressions * 30).toLocaleString()} (calculated)</div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Yearly Impressions</label>
                <div className="px-4 py-2.5 bg-muted border border-border rounded-lg text-sm text-muted-foreground mb-2">{(formData.dailyImpressions * 365).toLocaleString()} (calculated)</div>
                <p className="text-xs text-primary">Formula: Vehicle count × Visibility factor × Dwell time</p>
              </div>
            </div>
          </motion.div>
        );

      case 4:
        return (
          <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Base Pricing</h3>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Price per Day (₹) *</label>
                <input type="number" value={formData.pricePerDay} onChange={(e) => setFormData({ ...formData, pricePerDay: Number(e.target.value) })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded">Base rate for all tiers</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Duration-based Pricing</h3>
                <button onClick={() => setFormData({ ...formData, pricingTiers: [...formData.pricingTiers, { days: 0, discount: 0 }] })} className="flex items-center gap-1 px-3 py-1.5 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors">+ Add Tier</button>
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
                        <input type="number" value={tier.days} onChange={(e) => {
                          const newTiers = [...formData.pricingTiers];
                          newTiers[index] = { ...tier, days: Number(e.target.value) };
                          setFormData({ ...formData, pricingTiers: newTiers });
                        }} className="w-20 px-3 py-1.5 bg-secondary border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                      </div>
                      <div className="flex items-center gap-1">
                        <input type="number" value={tier.discount} onChange={(e) => {
                          const newTiers = [...formData.pricingTiers];
                          newTiers[index] = { ...tier, discount: Number(e.target.value) };
                          setFormData({ ...formData, pricingTiers: newTiers });
                        }} className="w-16 px-3 py-1.5 bg-secondary border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                        <span className="text-muted-foreground">%</span>
                      </div>
                      <div>
                        <span className="text-primary font-medium">₹{discountedRate.toLocaleString()}</span>
                        {tier.discount > 0 && <span className="text-xs text-muted-foreground line-through ml-1">₹{formData.pricePerDay.toLocaleString()}</span>}
                      </div>
                      <div>
                        <span className="font-semibold">₹{totalAmount.toLocaleString()}</span>
                        {savings > 0 && <span className="ml-2 px-2 py-0.5 bg-status-available/10 text-status-available text-xs rounded">Save ₹{savings.toLocaleString()}</span>}
                      </div>
                      <div className="text-right">
                        <button onClick={() => {
                          const newTiers = formData.pricingTiers.filter((_, i) => i !== index);
                          setFormData({ ...formData, pricingTiers: newTiers });
                        }} className="text-destructive hover:text-destructive/80 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Additional Charges</h3>
              <div className="p-4 border border-border rounded-lg mb-4">
                <h4 className="font-medium text-foreground mb-3">Printing Charges</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Material Cost (₹/sq ft)</label>
                    <input type="number" value={formData.materialCostPerSqFt} onChange={(e) => setFormData({ ...formData, materialCostPerSqFt: Number(e.target.value) })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Total Printing Cost</label>
                    <div className="flex items-center justify-between px-4 py-2.5 bg-muted border border-border rounded-lg text-sm">
                      <span>₹{printingCost.toLocaleString()}</span>
                      <span className="text-muted-foreground">({totalArea} sq ft)</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg mb-4">
                <h4 className="font-medium text-foreground mb-3">Installation Charges</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Base Installation Fee (₹)</label>
                    <input type="number" value={formData.installationFee} onChange={(e) => setFormData({ ...formData, installationFee: Number(e.target.value) })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Installation Type</label>
                    <div className="relative">
                      <select value={formData.installationType} onChange={(e) => setFormData({ ...formData, installationType: e.target.value as any })} className="w-full appearance-none px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10">
                        <option value="standard">Standard</option>
                        <option value="express">Express</option>
                        <option value="premium">Premium</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <h4 className="font-medium text-foreground mb-3">Maintenance Charges (Optional)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Monthly Maintenance (₹)</label>
                    <input type="number" value={formData.monthlyMaintenance} onChange={(e) => setFormData({ ...formData, monthlyMaintenance: Number(e.target.value) })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div className="flex items-center gap-2 py-2.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div onClick={() => setFormData({ ...formData, includeMaintenanceInPackage: !formData.includeMaintenanceInPackage })} className={cn("w-5 h-5 rounded border-2 flex items-center justify-center transition-colors", formData.includeMaintenanceInPackage ? "border-primary bg-primary" : "border-border")}>
                        {formData.includeMaintenanceInPackage && <Check className="w-3 h-3 text-primary-foreground" />}
                      </div>
                      <span className="text-sm text-foreground">Include in package</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border border-primary/20 rounded-lg bg-primary/5">
              <h4 className="flex items-center gap-2 font-semibold text-foreground mb-4">🧮 Total Cost Calculator (30 days example)</h4>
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

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Booking Duration Limits</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Minimum Days</label>
                  <input type="number" value={formData.minimumBookingDuration} onChange={(e) => setFormData({ ...formData, minimumBookingDuration: e.target.value })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Maximum Days</label>
                  <input type="number" value={formData.maximumBookingDuration} onChange={(e) => setFormData({ ...formData, maximumBookingDuration: e.target.value })} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 5:
        return (
          <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Primary Billboard Photos</h3>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer relative">
                <input type="file" multiple accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                <div className="text-4xl mb-3">📷</div>
                <p className="font-medium text-foreground mb-1">Drag and drop images here</p>
                <p className="text-sm text-muted-foreground mb-3">or click to browse</p>
                <button type="button" className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors">Choose Files</button>
                <p className="text-xs text-muted-foreground mt-3">Recommended: 1920x1080px • JPG, PNG • Max 5MB per file</p>
              </div>

              {formData.uploadedPhotos.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-foreground mb-3">Uploaded Photos ({formData.uploadedPhotos.length})</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {formData.uploadedPhotos.map((file, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                          <img src={URL.createObjectURL(file)} alt={`Upload ${index + 1}`} className="w-full h-full object-cover" />
                        </div>
                        <button onClick={() => removePhoto(index)} className="absolute top-2 right-2 p-1.5 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{file.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Photo Guidelines</h3>
              <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                <p className="text-sm text-muted-foreground mb-3">Please ensure your photos meet these quality standards:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {['High resolution (minimum 1280x720)', 'Good lighting (no shadows/glare)', 'No obstructions in frame', 'Shows full billboard clearly', 'Context/surroundings visible', 'Multiple angles provided'].map((guideline, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-foreground">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>{guideline}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">AR View Setup</h3>
              <label className="flex items-center gap-3 cursor-pointer mb-4">
                <div onClick={() => setFormData({ ...formData, enableARView: !formData.enableARView })} className={cn("w-5 h-5 rounded border-2 flex items-center justify-center transition-colors", formData.enableARView ? "border-primary bg-primary" : "border-border")}>
                  {formData.enableARView && <Check className="w-3 h-3 text-primary-foreground" />}
                </div>
                <span className="text-sm font-medium text-foreground">Enable AR View feature</span>
              </label>
              <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                <h4 className="flex items-center gap-2 font-medium text-foreground mb-2">📱 AR View Benefits</h4>
                <ul className="text-sm text-muted-foreground space-y-1.5">
                  <li>• Clients can visualize their creative in real location</li>
                  <li>• Increases booking conversion by 65%</li>
                  <li>• Provides immersive preview experience</li>
                  <li>• Reduces site visit requirements</li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Video Tour (Optional)</h3>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <div className="text-4xl mb-3">🎥</div>
                <p className="font-medium text-foreground mb-1">Upload a video walkthrough or 360° view</p>
                <button type="button" className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors mt-3">Upload Video</button>
                <p className="text-xs text-muted-foreground mt-3">MP4, MOV • Max 100MB • Recommended: 30-60 seconds</p>
              </div>
            </div>
          </motion.div>
        );

      case 6:
        return (
          <motion.div key="step6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="p-6 bg-status-available/10 rounded-lg border border-status-available/20 text-center">
              <div className="text-4xl mb-3">✅</div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Publish</h3>
              <p className="text-sm text-muted-foreground">Review your billboard details and publish when ready</p>
            </div>

            <div className="space-y-4">
              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-foreground">Basic Details</h4>
                  <button onClick={() => setCurrentStep(1)} className="text-xs text-primary hover:underline">Edit</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div><span className="text-muted-foreground">ID:</span><span className="text-foreground ml-2">{formData.billboardId}</span></div>
                  <div><span className="text-muted-foreground">Name:</span><span className="text-foreground ml-2">{formData.name || 'Not set'}</span></div>
                  <div><span className="text-muted-foreground">Status:</span><span className="text-foreground ml-2 capitalize">{formData.status.replace(/_/g, ' ')}</span></div>
                  <div><span className="text-muted-foreground">Ownership:</span><span className="text-foreground ml-2 capitalize">{formData.ownershipType.replace(/_/g, ' ')}</span></div>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-foreground">Physical Specifications</h4>
                  <button onClick={() => setCurrentStep(2)} className="text-xs text-primary hover:underline">Edit</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div><span className="text-muted-foreground">Size:</span><span className="text-foreground ml-2">{formData.width} × {formData.height} ft</span></div>
                  <div><span className="text-muted-foreground">Area:</span><span className="text-foreground ml-2">{totalArea} sq ft</span></div>
                  <div><span className="text-muted-foreground">Media Type:</span><span className="text-foreground ml-2">{formData.mediaTypeName || 'Not set'}</span></div>
                  <div><span className="text-muted-foreground">Lighting:</span><span className="text-foreground ml-2 capitalize">{formData.litType.replace(/-/g, ' ')}</span></div>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-foreground">Location</h4>
                  <button onClick={() => setCurrentStep(3)} className="text-xs text-primary hover:underline">Edit</button>
                </div>
                <p className="text-sm text-muted-foreground">{formData.streetAddress1 || 'Address not set'}{formData.areaLocality && `, ${formData.areaLocality}`}{formData.city && `, ${cities.find(c => c.id === formData.city)?.name}`}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mt-2">
                  <div><span className="text-muted-foreground">Daily Impressions:</span><span className="text-foreground ml-2">{formData.dailyImpressions.toLocaleString()}</span></div>
                  <div><span className="text-muted-foreground">Vehicle Count:</span><span className="text-foreground ml-2">{formData.vehicleCount.toLocaleString()}/day</span></div>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-foreground">Pricing</h4>
                  <button onClick={() => setCurrentStep(4)} className="text-xs text-primary hover:underline">Edit</button>
                </div>
                <div className="text-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground">Base Rate:</span>
                    <span className="text-foreground font-medium">₹{formData.pricePerDay.toLocaleString()}/day</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">30-day Rate:</span>
                    <span className="text-foreground font-medium">₹{(formData.pricePerDay * 30 * (1 - (formData.pricingTiers.find(t => t.days === 30)?.discount || 0) / 100)).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-foreground">Photos & Media</h4>
                  <button onClick={() => setCurrentStep(5)} className="text-xs text-primary hover:underline">Edit</button>
                </div>
                <div className="text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Photos Uploaded:</span>
                    <span className="text-foreground">{formData.uploadedPhotos.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">AR View:</span>
                    <span className="text-foreground">{formData.enableARView ? 'Enabled' : 'Disabled'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border border-primary/20 rounded-lg bg-primary/5">
              <h4 className="font-medium text-foreground mb-4">Visibility & Publishing Options</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Visibility</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div onClick={() => setFormData({ ...formData, visibility: 'private' })} className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors", formData.visibility === 'private' ? "border-primary bg-primary" : "border-border")}>
                        {formData.visibility === 'private' && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
                      </div>
                      <span className="text-sm text-foreground">Private</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div onClick={() => setFormData({ ...formData, visibility: 'public' })} className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors", formData.visibility === 'public' ? "border-primary bg-primary" : "border-border")}>
                        {formData.visibility === 'public' && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
                      </div>
                      <span className="text-sm text-foreground">Public</span>
                    </label>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{formData.visibility === 'private' ? 'Only visible to you and your team' : 'Visible to all clients in the marketplace'}</p>
                </div>

                <div className="space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <div onClick={() => setFormData({ ...formData, notifyClients: !formData.notifyClients })} className={cn("w-5 h-5 rounded border-2 flex items-center justify-center transition-colors mt-0.5", formData.notifyClients ? "border-primary bg-primary" : "border-border")}>
                      {formData.notifyClients && <Check className="w-3 h-3 text-primary-foreground" />}
                    </div>
                    <div>
                      <span className="text-sm font-medium text-foreground">Notify all clients</span>
                      <p className="text-xs text-muted-foreground mt-0.5">Send notification to all registered clients about this new billboard</p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <div onClick={() => setFormData({ ...formData, postOnSocialMedia: !formData.postOnSocialMedia })} className={cn("w-5 h-5 rounded border-2 flex items-center justify-center transition-colors mt-0.5", formData.postOnSocialMedia ? "border-primary bg-primary" : "border-border")}>
                      {formData.postOnSocialMedia && <Check className="w-3 h-3 text-primary-foreground" />}
                    </div>
                    <div>
                      <span className="text-sm font-medium text-foreground">Post on social media</span>
                      <p className="text-xs text-muted-foreground mt-0.5">Automatically share this billboard on your social media channels</p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <div onClick={() => setFormData({ ...formData, makeFeatured: !formData.makeFeatured })} className={cn("w-5 h-5 rounded border-2 flex items-center justify-center transition-colors mt-0.5", formData.makeFeatured ? "border-primary bg-primary" : "border-border")}>
                      {formData.makeFeatured && <Check className="w-3 h-3 text-primary-foreground" />}
                    </div>
                    <div>
                      <span className="text-sm font-medium text-foreground">Make it featured</span>
                      <p className="text-xs text-muted-foreground mt-0.5">Highlight this billboard on top of marketplace listings</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium text-foreground mb-2">Ready to publish?</h4>
              <p className="text-sm text-muted-foreground mb-4">Once published, your billboard will be {formData.visibility === 'public' ? 'visible to all clients' : 'saved privately'}. You can always edit these details later from the billboard management page.</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="w-4 h-4 text-status-available" />
                <span>All required information has been provided</span>
              </div>
            </div>
          </motion.div>
        );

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
            <div className="flex items-start justify-between p-4 sm:p-6 border-b border-border flex-shrink-0">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  {editBillboardId ? 'Edit Billboard' : 'Add New Billboard'}
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">
                  Fill in the details to {editBillboardId ? 'update' : 'add a new'} billboard to your inventory
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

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

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
              <AnimatePresence mode="wait">
                {renderStepContent()}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between p-4 sm:p-6 border-t border-border flex-shrink-0 bg-card gap-3">
              <button
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 border border-border rounded-lg text-xs sm:text-sm font-medium text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span className="hidden sm:inline">Save Draft</span>
                <span className="sm:hidden">Save</span>
              </button>
              <div className="flex items-center gap-2 sm:gap-3">
                {currentStep > 1 && (
                  <button
                    onClick={handlePrevious}
                    disabled={isSaving}
                    className="px-4 sm:px-6 py-2 sm:py-2.5 border border-border rounded-lg text-xs sm:text-sm font-medium text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
                  >
                    Previous
                  </button>
                )}
                <button
                  onClick={handleNext}
                  disabled={isSaving}
                  className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 bg-primary text-primary-foreground rounded-lg text-xs sm:text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {currentStep === 6 ? 'Publish Billboard' : 'Next'}
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}