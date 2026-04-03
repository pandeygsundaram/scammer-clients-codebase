'use client';

import { HoardingFieldOption } from '@/lib/api/hoarding';
import { HoardingForm } from './HoardingForm';

interface SkysignFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function SkysignForm({ formData, setFormData, materials, frameTypes }: SkysignFormProps) {
  return <HoardingForm formData={formData} setFormData={setFormData} materials={materials} frameTypes={frameTypes} />;
}
