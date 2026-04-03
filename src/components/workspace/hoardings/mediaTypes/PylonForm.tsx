'use client';

import { HoardingFieldOption } from '@/lib/api/hoarding';
import { HoardingForm } from './HoardingForm';

interface PylonFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function PylonForm({ formData, setFormData, materials, frameTypes }: PylonFormProps) {
  return <HoardingForm formData={formData} setFormData={setFormData} materials={materials} frameTypes={frameTypes} />;
}
