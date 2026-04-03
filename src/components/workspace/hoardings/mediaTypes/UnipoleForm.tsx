'use client';

import { HoardingFieldOption } from '@/lib/api/hoarding';
import { HoardingForm } from './HoardingForm';

interface UnipoleFormProps {
  formData: any;
  setFormData: (data: any) => void;
  materials: HoardingFieldOption[];
  frameTypes: HoardingFieldOption[];
}

export function UnipoleForm({ formData, setFormData, materials, frameTypes }: UnipoleFormProps) {
  return <HoardingForm formData={formData} setFormData={setFormData} materials={materials} frameTypes={frameTypes} />;
}
