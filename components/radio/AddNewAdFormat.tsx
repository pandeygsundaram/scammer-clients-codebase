// components/radio/AddNewAdFormat.tsx - FIXED VERSION
'use client';

import { useState } from 'react';
import { radioAdFormatAPI } from '@/lib/api/radioAdFormat';
import { CreateAdFormatPayload } from '@/types/radio';
import toast from 'react-hot-toast';
import { InfoIcon, Plus, Trash2, TrendingUp } from 'lucide-react';

interface AddNewAdFormatProps {
  mediaId: string; // REQUIRED: The radio station ID
  onAdFormatCreated: () => void;
}

interface DurationPrice {
  duration: number;
  price: number;
}

export function AddNewAdFormat({ mediaId, onAdFormatCreated }: AddNewAdFormatProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration_option: 'range' as 'range' | 'fixed',
    duration_unit: 'second' as 'second' | 'minute',
    min_duration: 10,
    max_duration: 60,
    base_duration: 30,
    price: 5000,
    enable_immediately: false,
  });

  const [durationPrices, setDurationPrices] = useState<DurationPrice[]>([
    { duration: 10, price: 5000 }
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Please enter format name');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('Please enter description');
      return;
    }

    if (!mediaId) {
      toast.error('Media ID is required');
      return;
    }

    setIsLoading(true);

    try {
      // Build payload based on duration option
      const payload: CreateAdFormatPayload = {
        media: mediaId, // ✅ CRITICAL: Include the radio station ID
        name: formData.name,
        description: formData.description,
        duration_option: formData.duration_option,
        duration_unit: formData.duration_unit,
        enable_immediately: formData.enable_immediately,
      };

      if (formData.duration_option === 'range') {
        // Range pricing mode
        payload.min_duration = formData.min_duration;
        payload.max_duration = formData.max_duration;
        payload.base_duration = formData.base_duration;
        payload.price = formData.price;
      } else {
        // Fixed durations mode
        payload.base_duration = durationPrices[0].duration;
        payload.price = durationPrices[0].price;
        payload.adformat_fixed_price = durationPrices.map(dp => ({
          duration: dp.duration,
          price: dp.price
        }));
      }

      console.log('📦 Final payload being sent:', JSON.stringify(payload, null, 2));

      const response = await radioAdFormatAPI.create(payload);
      
      if (response.status) {
        toast.success('Ad Format created successfully!');
        
        // Reset form
        setFormData({
          name: '',
          description: '',
          duration_option: 'range',
          duration_unit: 'second',
          min_duration: 10,
          max_duration: 60,
          base_duration: 30,
          price: 5000,
          enable_immediately: false,
        });
        
        setDurationPrices([{ duration: 10, price: 5000 }]);
        
        onAdFormatCreated();
      } else {
        toast.error(response.message || 'Failed to create ad format');
      }
    } catch (error) {
      console.error('❌ Error creating ad format:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Failed to create ad format';
      toast.error(errorMessage, {
        duration: 5000,
        style: {
          maxWidth: '500px',
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addDurationPrice = () => {
    setDurationPrices([...durationPrices, { duration: 10, price: 5000 }]);
  };

  const removeDurationPrice = (index: number) => {
    if (durationPrices.length > 1) {
      setDurationPrices(durationPrices.filter((_, i) => i !== index));
    }
  };

  const updateDurationPrice = (index: number, field: 'duration' | 'price', value: number) => {
    const updated = [...durationPrices];
    updated[index][field] = value;
    setDurationPrices(updated);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 w-full">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Format Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-900 mb-2">
            Format Name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            type="text"
            placeholder="e.g., Traffic Sponsorship"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-900 mb-2">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            placeholder="Describe what this ad format offers to advertisers..."
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            required
          />
        </div>

        {/* Duration Options - NATIVE RADIOS */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-3">
            Duration Options
          </label>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                checked={formData.duration_option === 'range'}
                onChange={() => handleInputChange('duration_option', 'range')}
                className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900"
              />
              <span className="text-sm text-gray-700">Duration Range</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                checked={formData.duration_option === 'fixed'}
                onChange={() => handleInputChange('duration_option', 'fixed')}
                className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900"
              />
              <span className="text-sm text-gray-700">Fixed Durations</span>
            </label>
          </div>
        </div>

        {/* Duration Unit - NATIVE RADIOS */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-3">
            Duration Unit
          </label>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                checked={formData.duration_unit === 'second'}
                onChange={() => handleInputChange('duration_unit', 'second')}
                className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900"
              />
              <span className="text-sm text-gray-700">Seconds</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                checked={formData.duration_unit === 'minute'}
                onChange={() => handleInputChange('duration_unit', 'minute')}
                className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900"
              />
              <span className="text-sm text-gray-700">Minutes</span>
            </label>
          </div>
        </div>

        {/* Duration Range/Fixed Section */}
        {formData.duration_option === 'range' ? (
          /* Duration Range Mode */
          <>
            {/* Min and Max Duration - Side by Side */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Min Duration ({formData.duration_unit === 'second' ? 'sec' : 'min'})
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.min_duration}
                  onChange={(e) => handleInputChange('min_duration', parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Max Duration ({formData.duration_unit === 'second' ? 'sec' : 'min'})
                </label>
                <input
                  type="number"
                  min={formData.min_duration}
                  value={formData.max_duration}
                  onChange={(e) => handleInputChange('max_duration', parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            {/* Pricing Configuration - SIDE BY SIDE */}
            <div className="bg-blue-50/50 border border-blue-200 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <h5 className="text-sm font-semibold text-gray-900">Pricing Configuration</h5>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Base Duration ({formData.duration_unit === 'second' ? 'sec' : 'min'})
                  </label>
                  <input
                    type="number"
                    placeholder="30"
                    min="1"
                    value={formData.base_duration}
                    onChange={(e) => handleInputChange('base_duration', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1.5">Reference duration for pricing</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Base Price (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="5000"
                    min="0"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1.5">Price for base duration</p>
                </div>
              </div>

              {/* Info message */}
              <div className="flex items-start gap-2 bg-white/60 p-3 rounded text-xs text-gray-600">
                <InfoIcon className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>Price per {formData.duration_unit}: ₹{(formData.price / formData.base_duration).toFixed(2)}</span>
              </div>
            </div>
          </>
        ) : (
          /* Fixed Durations Mode */
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-gray-900">
                Duration & Price Options
              </h4>
              <button
                type="button"
                onClick={addDurationPrice}
                className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            </div>

            {durationPrices.map((dp, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="e.g., 10"
                    min="1"
                    value={dp.duration}
                    onChange={(e) => updateDurationPrice(index, 'duration', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.duration_unit === 'second' ? 'sec' : 'min'}</p>
                </div>
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="e.g., 5000"
                    min="0"
                    value={dp.price}
                    onChange={(e) => updateDurationPrice(index, 'price', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">₹ Price</p>
                </div>
                {durationPrices.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDurationPrice(index)}
                    className="mt-1 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2 mt-3">
              <InfoIcon className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-900">
                Add multiple duration options with individual pricing. Each option will be available to advertisers.
              </p>
            </div>
          </div>
        )}

        {/* Enable Immediately */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">Enable Immediately</p>
            <p className="text-xs text-gray-500 mt-0.5">Make available to producers</p>
          </div>
          <label className="relative inline-block w-11 h-6 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.enable_immediately}
              onChange={(e) => handleInputChange('enable_immediately', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-900"></div>
          </label>
        </div>

        {/* Info Alert */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex gap-3">
            <InfoIcon className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-gray-700 leading-relaxed">
              <p>After creating the ad format, configure</p>
              <p className="font-semibold mt-0.5">Time Slots</p>
              <p className="mt-0.5">multipliers and adjust</p>
              <p className="font-semibold mt-0.5">Day-Wise Rates</p>
              <p className="mt-0.5">to fine-tune your pricing strategy.</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setFormData({
                name: '',
                description: '',
                duration_option: 'range',
                duration_unit: 'second',
                min_duration: 10,
                max_duration: 60,
                base_duration: 30,
                price: 5000,
                enable_immediately: false,
              });
              setDurationPrices([{ duration: 10, price: 5000 }]);
            }}
            className="flex-1 px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
          >
            {isLoading ? 'Creating...' : 'Add Format'}
          </button>
        </div>
      </form>
    </div>
  );
}