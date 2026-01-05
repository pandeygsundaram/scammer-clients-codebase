// components/workspace/transit-media/vehicle-form/AddVehicleForm.tsx - COMPLETE

'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StepIndicator } from './StepIndicator';
import { Step1VehicleDetails } from './Step1VehicleDetails';
import { Step2AdFormats } from './Step2AdFormats';
import { Step3RouteDetails } from './Step3RouteDetails';
import { Step4Review } from './Step4Review';
import { useToast } from '@/hooks/use-toast';
import { transitMediaAPI } from '@/lib/api/transitMedia';
import { userAPI } from '@/lib/api/users';
import { getUserProfile } from '@/lib/api/config';
import type {
  CreateAdFormatPayload,
  CreateRoutePayload,
  CreateSchedulePayload,
} from '@/types/transitMedia';

interface AddVehicleFormProps {
  onComplete: () => void;
  onBack: () => void;
}

const steps = [
  { number: 1, title: 'Step 1', subtitle: 'Vehicle Details' },
  { number: 2, title: 'Step 2', subtitle: 'Ad Formats & Pricing' },
  { number: 3, title: 'Step 3', subtitle: 'Route Details' },
  { number: 4, title: 'Step 4', subtitle: 'Review & Publish' },
];

interface FormData {
  // Step 1
  vehicleType: string; // Transit mode ID
  listingName: string;
  operationalLocation: {
    area: string;
    city: string; // City ID
    state: string; // State ID
  };
  // Step 2
  adFormats: CreateAdFormatPayload[];
  // Step 3
  routes: CreateRoutePayload[];
  operatingSchedule: CreateSchedulePayload;
  // Step 4
  confirmed: boolean;
  // Backend IDs
  managementId?: string; // Created in Step 1
}

const defaultFormData: FormData = {
  vehicleType: '',
  listingName: '',
  operationalLocation: {
    area: '',
    city: '',
    state: '',
  },
  adFormats: [],
  routes: [],
  operatingSchedule: {
    start_time: '06:00',
    end_time: '23:00',
    daily_trips: 15,
    operating_days: 'Daily (Mon-Sun)',
    is_active: true,
  },
  confirmed: false,
};

export function AddVehicleForm({ onComplete, onBack }: AddVehicleFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [userAgency, setUserAgency] = useState<string | null>(null);
  const [isLoadingAgency, setIsLoadingAgency] = useState(true);
  const { toast } = useToast();

  // Load user agency on mount
  useEffect(() => {
    loadUserAgency();
  }, []);

  const loadUserAgency = async () => {
    console.log('🔄 Loading user agency (production house)...');
    
    try {
      setIsLoadingAgency(true);
      
      // Method 1: Try to get from API
      try {
        console.log('📡 Attempting to fetch user profile from API...');
        const profile = await userAPI.getProfile();
        console.log('✅ User Profile from API:', profile);
        
        if (profile && profile.production_house) {
          setUserAgency(profile.production_house.id);
          console.log('✅ Production House (Agency) loaded from API:', profile.production_house.id);
          setIsLoadingAgency(false);
          return;
        }
      } catch (apiError: any) {
        console.warn('⚠️ API profile fetch failed:', apiError.message);
      }
      
      // Method 2: Try localStorage - THIS WILL WORK FOR YOU
      console.log('📦 Checking localStorage for user profile...');
      const localProfile = getUserProfile();
      console.log('📦 localStorage profile:', localProfile);
      
      if (localProfile) {
        // Extract production_house.id (which is the agency for transit media)
        const productionHouse = (localProfile as any).production_house;
        
        if (productionHouse && productionHouse.id) {
          setUserAgency(productionHouse.id);
          console.log('✅ Production House (Agency) loaded from localStorage:', productionHouse.id);
          setIsLoadingAgency(false);
          return;
        }
      }
      
      // No agency found
      console.error('❌ No production house found in profile');
      toast({
        title: 'Production House Required',
        description: 'Your account must be assigned to a production house. Please contact support.',
        variant: 'destructive',
      });
      
    } catch (error) {
      console.error('❌ Error in loadUserAgency:', error);
      toast({
        title: 'Error',
        description: 'Failed to load user profile. Please refresh the page.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAgency(false);
    }
  };

  const updateFormData = (updates: Partial<FormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  // ============================================
  // STEP 1: Create Transit Management
  // ============================================
  const handleStep1Next = async () => {
    console.log('🚀 Step 1: Validating and creating vehicle...');
    console.log('📋 Current Form Data:', formData);
    console.log('🏢 User Agency (Production House):', userAgency);
    
    // Validation
    if (!formData.vehicleType) {
      toast({
        title: 'Vehicle type required',
        description: 'Please select a vehicle type to continue.',
        variant: 'destructive',
      });
      return;
    }
    
    if (!formData.listingName.trim()) {
      toast({
        title: 'Listing name required',
        description: 'Please enter a listing name to continue.',
        variant: 'destructive',
      });
      return;
    }
    
    if (!formData.operationalLocation.area.trim()) {
      toast({
        title: 'Area required',
        description: 'Please enter the operational area.',
        variant: 'destructive',
      });
      return;
    }
    
    if (!formData.operationalLocation.city) {
      toast({
        title: 'City required',
        description: 'Please select a city.',
        variant: 'destructive',
      });
      return;
    }
    
    if (!formData.operationalLocation.state) {
      toast({
        title: 'State required',
        description: 'Please select a state.',
        variant: 'destructive',
      });
      return;
    }

    // Check for agency (production house)
    if (!userAgency) {
      toast({
        title: 'Production House Required',
        description: 'Your account must be assigned to a production house. Please contact support.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsLoading(true);

      // Create transit management WITH agency (production house ID)
      const payload = {
        transit_mode: formData.vehicleType,
        name: formData.listingName,
        area: formData.operationalLocation.area,
        city: formData.operationalLocation.city,
        state: formData.operationalLocation.state,
        agency: userAgency, // Production House ID
      };

      console.log('📤 Sending payload:', payload);

      const response = await transitMediaAPI.createVehicle(payload);
      console.log('✅ Vehicle created successfully:', response);

      updateFormData({ managementId: response.data.id });

      toast({
        title: 'Vehicle Details Saved',
        description: 'Moving to ad formats configuration.',
      });

      setCurrentStep(2);
      
    } catch (error: any) {
      console.error('❌ Failed to create vehicle:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save vehicle details',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================
  // STEP 2: Ad Formats
  // ============================================
  const handleAddFormat = React.useCallback((format: CreateAdFormatPayload) => {
    setFormData((prev) => ({
      ...prev,
      adFormats: [...prev.adFormats, format],
    }));
    toast({
      title: 'Format Added',
      description: `${format.name} has been added to your formats.`,
    });
  }, [toast]);

  const handleRemoveFormat = React.useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      adFormats: prev.adFormats.filter((_, i) => i !== index),
    }));
  }, []);

  const handleStep2Next = async () => {
    if (formData.adFormats.length === 0) {
      toast({
        title: 'Warning',
        description: 'Consider adding at least one ad format.',
        variant: 'default',
      });
    }

    try {
      setIsLoading(true);

      // Create all ad formats
      if (formData.adFormats.length > 0 && formData.managementId) {
        const promises = formData.adFormats.map(format =>
          transitMediaAPI.createAdFormat(formData.managementId!, format)
        );
        await Promise.all(promises);

        toast({
          title: 'Ad Formats Saved',
          description: `${formData.adFormats.length} format(s) saved successfully.`,
        });
      }

      setCurrentStep(3);
    } catch (error: any) {
      console.error('Failed to save ad formats:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save ad formats',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================
  // STEP 3: Routes & Schedule
  // ============================================
  const handleAddRoute = React.useCallback((route: CreateRoutePayload) => {
    console.log('📍 Adding route:', route);
    setFormData((prev) => ({
      ...prev,
      routes: [...prev.routes, route],
    }));
  }, []);

  const handleRemoveRoute = React.useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      routes: prev.routes.filter((_, i) => i !== index),
    }));
  }, []);

  const handleScheduleChange = React.useCallback((schedule: CreateSchedulePayload) => {
    console.log('📅 Schedule changed:', schedule);
    setFormData((prev) => ({
      ...prev,
      operatingSchedule: schedule,
    }));
  }, []);

  const handleStep3Next = async () => {
    try {
      setIsLoading(true);

      if (!formData.managementId) {
        throw new Error('Management ID not found');
      }

      // Create all routes
      if (formData.routes.length > 0) {
        const promises = formData.routes.map(route =>
          transitMediaAPI.createRoute(formData.managementId!, route)
        );
        await Promise.all(promises);

        toast({
          title: 'Routes Saved',
          description: `${formData.routes.length} route(s) saved successfully.`,
        });
      }

      // Save operating schedule
      await transitMediaAPI.saveSchedule(
        formData.managementId,
        formData.operatingSchedule
      );

      toast({
        title: 'Schedule Saved',
        description: 'Operating schedule saved successfully.',
      });

      setCurrentStep(4);
    } catch (error: any) {
      console.error('Failed to save routes/schedule:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save route details',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================
  // STEP 4: Publish
  // ============================================
  const handlePublish = async () => {
    if (!formData.confirmed) {
      toast({
        title: 'Confirmation required',
        description: 'Please confirm the vehicle details before publishing.',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.managementId) {
      toast({
        title: 'Error',
        description: 'Vehicle management ID not found.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsLoading(true);

      // Publish vehicle
      await transitMediaAPI.publishVehicle(formData.managementId);

      toast({
        title: 'Vehicle Published!',
        description: 'Your vehicle has been successfully added to the fleet.',
      });

      onComplete();
    } catch (error: any) {
      console.error('Failed to publish vehicle:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to publish vehicle',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (currentStep === 1) {
      handleStep1Next();
    } else if (currentStep === 2) {
      handleStep2Next();
    } else if (currentStep === 3) {
      handleStep3Next();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Show loading state while fetching agency
  if (isLoadingAgency) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading user profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Step Indicator */}
      <StepIndicator steps={steps} currentStep={currentStep} />

      {/* Step Content */}
      <div className="mb-8">
        {currentStep === 1 && (
          <Step1VehicleDetails
            selectedType={formData.vehicleType}
            onSelectType={(type) => updateFormData({ vehicleType: type })}
            listingName={formData.listingName}
            onListingNameChange={(name) => updateFormData({ listingName: name })}
            operationalLocation={formData.operationalLocation}
            onLocationChange={(location) =>
              updateFormData({ operationalLocation: location })
            }
          />
        )}

        {currentStep === 2 && (
          <Step2AdFormats
            addedFormats={formData.adFormats}
            onAddFormat={handleAddFormat}
            onRemoveFormat={handleRemoveFormat}
          />
        )}

        {currentStep === 3 && (
          <Step3RouteDetails
            routes={formData.routes}
            onAddRoute={handleAddRoute}
            onRemoveRoute={handleRemoveRoute}
            operatingSchedule={formData.operatingSchedule}
            onScheduleChange={handleScheduleChange}
          />
        )}

        {currentStep === 4 && (
          <Step4Review
            formData={formData}
            confirmed={formData.confirmed}
            onConfirmChange={(confirmed) => updateFormData({ confirmed })}
          />
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-border">
        <Button
          variant="outline"
          onClick={currentStep === 1 ? onBack : handlePrevious}
          disabled={isLoading}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </Button>

        {currentStep < 4 ? (
          <Button
            onClick={handleNext}
            disabled={isLoading}
            className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            {isLoading ? 'Saving...' : 'Next Step'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            onClick={handlePublish}
            disabled={isLoading}
            className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            <Check className="w-4 h-4" />
            {isLoading ? 'Publishing...' : 'Publish Vehicle'}
          </Button>
        )}
      </div>
    </div>
  );
}