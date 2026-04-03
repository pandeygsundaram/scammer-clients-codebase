'use client';

import { HoardingFieldOption } from '@/lib/api/hoarding';

interface MetroStationFormProps {
  formData: any;
  setFormData: (data: any) => void;
  metroAdFormats: HoardingFieldOption[];
}

export function MetroStationForm({ formData, setFormData, metroAdFormats }: MetroStationFormProps) {
  return (
    <>
      <div className="p-4 bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-200 dark:border-indigo-800 rounded-lg mb-6">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🚇</span>
          <div>
            <h4 className="font-medium text-foreground mb-1">Metro Station Ad Format *</h4>
            <p className="text-sm text-muted-foreground">Select the specific advertising format</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {metroAdFormats.map((format) => (
          <div
            key={format.id}
            onClick={() => setFormData({ 
              ...formData, 
              metroAdFormat: format.id,
              metroAdFormatName: format.name 
            })}
            className={`p-4 border rounded-lg cursor-pointer transition-all ${
              formData.metroAdFormat === format.id
                ? 'border-primary bg-primary/5 ring-2 ring-primary'
                : 'border-border hover:border-primary/50'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors ${
                formData.metroAdFormat === format.id
                  ? 'border-primary bg-primary'
                  : 'border-border'
              }`}>
                {formData.metroAdFormat === format.id && (
                  <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                )}
              </div>
              <div>
                <p className="font-medium text-foreground">{format.name}</p>
                {format.description && (
                  <p className="text-sm text-muted-foreground mt-1">{format.description}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {!formData.metroAdFormat && (
        <p className="text-sm text-primary mt-4">Please select an ad format to continue</p>
      )}
    </>
  );
}
