'use client';

import { HoardingFieldOption } from '@/lib/api/hoarding';
import { HoardingForm } from './HoardingForm';

interface GantryFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function GantryForm({ formData, setFormData, materials, frameTypes }: GantryFormProps) {
  return <HoardingForm formData={formData} setFormData={setFormData} materials={materials} frameTypes={frameTypes} />;
}
