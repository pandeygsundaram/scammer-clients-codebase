'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StepIndicator } from './StepIndicator';
import { Step1VehicleDetails } from './Step1VehicleDetails';
import { Step2AdFormats } from './Step2AdFormats';
import { Step3RouteDetails } from './Step3RouteDetails';
import { Step4Review } from './Step4Review';
import {
  VehicleFormData,
  defaultFormData,
  AdFormat,
} from '../vehicleData';
import { useToast } from '@/hooks/use-toast';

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

export function AddVehicleForm({ onComplete, onBack }: AddVehicleFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<VehicleFormData>(defaultFormData);
  const { toast } = useToast();

  const handleNext = () => {
    if (currentStep === 1) {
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
    }

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePublish = () => {
    if (!formData.confirmed) {
      toast({
        title: 'Confirmation required',
        description: 'Please confirm the vehicle details before publishing.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Vehicle Published!',
      description: 'Your vehicle has been successfully added to the fleet.',
    });
    onComplete();
  };

  const updateFormData = (updates: Partial<VehicleFormData>) => {
    setFormData({ ...formData, ...updates });
  };

  const handleAddFormat = (format: AdFormat) => {
    if (!formData.adFormats.find((f) => f.id === format.id)) {
      updateFormData({ adFormats: [...formData.adFormats, format] });
      toast({
        title: 'Format Added',
        description: `${format.name} has been added to your formats.`,
      });
    }
  };

  const handleRemoveFormat = (formatId: string) => {
    updateFormData({
      adFormats: formData.adFormats.filter((f) => f.id !== formatId),
    });
  };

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
            onListingNameChange={(name) =>
              updateFormData({ listingName: name })
            }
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
            onRoutesChange={(routes) => updateFormData({ routes })}
            operatingSchedule={formData.operatingSchedule}
            onScheduleChange={(schedule) =>
              updateFormData({ operatingSchedule: schedule })
            }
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
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </Button>

        {currentStep < 4 ? (
          <Button
            onClick={handleNext}
            className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            Next Step
            <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            onClick={handlePublish}
            className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            <Check className="w-4 h-4" />
            Publish Vehicle
          </Button>
        )}
      </div>
    </div>
  );
}