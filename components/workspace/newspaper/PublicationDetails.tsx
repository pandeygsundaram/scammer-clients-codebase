// components/workspace/newspaper/PublicationDetails.tsx - UPDATE (Remove top profile card)

'use client';

import { useState } from 'react';
import { Save, X } from 'lucide-react';
import { motion } from 'framer-motion';

interface PublicationDetailsProps {
  onSave?: (details: PublicationDetailsData) => void;
  initialData?: PublicationDetailsData;
}

export interface PublicationDetailsData {
  newspaperName: string;
  establishedYear: string;
  language: string;
  schedule: string;
  readership: string;
  circulation: string;
  description: string;
  logo?: string;
}

const scheduleOptions = [
  'Daily Morning',
  'Daily Evening',
  'Daily Morning & Evening',
  'Weekly',
  'Bi-Weekly',
  'Monthly',
];

export function PublicationDetails({ 
  onSave, 
  initialData 
}: PublicationDetailsProps) {
  const [formData, setFormData] = useState<PublicationDetailsData>(
    initialData || {
      newspaperName: '',
      establishedYear: '',
      language: '',
      schedule: '',
      readership: '',
      circulation: '',
      description: '',
      logo: '',
    }
  );

  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = (field: keyof PublicationDetailsData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (onSave) {
      onSave(formData);
    }
    setHasChanges(false);
  };

  const handleDiscard = () => {
    if (initialData) {
      setFormData(initialData);
    }
    setHasChanges(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b-2 border-gray-200 dark:border-gray-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
          Publication Details
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Update your publication&apos;s public profile and contact information.
        </p>
      </div>

      {/* Form Content */}
      <div className="p-6 space-y-6">
        {/* Row 1: Newspaper Name & Est. Year */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Newspaper Name
            </label>
            <input
              type="text"
              value={formData.newspaperName}
              onChange={(e) => handleChange('newspaperName', e.target.value)}
              placeholder="Daily Karnataka"
              className="w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Est. Year
            </label>
            <input
              type="text"
              value={formData.establishedYear}
              onChange={(e) => handleChange('establishedYear', e.target.value)}
              placeholder="1984"
              className="w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Row 2: Language & Schedule */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Language
            </label>
            <input
              type="text"
              value={formData.language}
              onChange={(e) => handleChange('language', e.target.value)}
              placeholder="Kannada"
              className="w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Schedule
            </label>
            <select
              value={formData.schedule}
              onChange={(e) => handleChange('schedule', e.target.value)}
              className="w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
            >
              <option value="">Select schedule</option>
              {scheduleOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 3: Readership & Circulation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Readership
            </label>
            <input
              type="text"
              value={formData.readership}
              onChange={(e) => handleChange('readership', e.target.value)}
              placeholder="1.2 Million"
              className="w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Circulation
            </label>
            <input
              type="text"
              value={formData.circulation}
              onChange={(e) => handleChange('circulation', e.target.value)}
              placeholder="450,000"
              className="w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Leading Kannada newspaper with extensive reach across Karnataka. Specializing in breaking news, politics, and business coverage."
            rows={4}
            className="w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            onClick={handleDiscard}
            disabled={!hasChanges}
            className="px-6 py-3 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="flex items-center gap-2">
              <X className="w-5 h-5" />
              Discard Changes
            </span>
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="flex items-center gap-2">
              <Save className="w-5 h-5" />
              Save Settings
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}