// components/workspace/newspaper/PublicationDetails.tsx

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, X } from "lucide-react";

export interface PublicationDetailsData {
  newspaperName: string;
  establishedYear: string;
  language: string;
  schedule: string;
  readership: string;
  circulation: string;
  description: string;
  logo: string;
}

interface PublicationDetailsProps {
  onSave: (details: PublicationDetailsData) => void;
  onUpdate?: (details: PublicationDetailsData) => void; // Real-time update callback
  initialData?: PublicationDetailsData;
  isInitialSetup?: boolean;
}

export function PublicationDetails({ 
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false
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

  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Track changes
  useEffect(() => {
    if (initialData) {
      const changed = Object.keys(formData).some(
        key => formData[key as keyof PublicationDetailsData] !== initialData[key as keyof PublicationDetailsData]
      );
      setHasChanges(changed);
    }
  }, [formData, initialData]);

  // Real-time update effect - trigger onUpdate when form data changes
  useEffect(() => {
    if (onUpdate && !isInitialSetup) {
      onUpdate(formData);
    }
  }, [formData, onUpdate, isInitialSetup]);

  const handleInputChange = (field: keyof PublicationDetailsData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    onSave(formData);
    setIsSaving(false);
    setHasChanges(false);
  };

  const handleDiscard = () => {
    if (initialData) {
      setFormData(initialData);
      setHasChanges(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 p-6 md:p-8 shadow-sm"
    >
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Publication Details
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Update your publication&apos;s public profile and contact information.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Two Column Layout for Name and Year */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Newspaper Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Newspaper Name
            </label>
            <input
              type="text"
              required
              value={formData.newspaperName}
              onChange={(e) => handleInputChange('newspaperName', e.target.value)}
              placeholder="Daily Karnataka"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>

          {/* Established Year */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Est. Year
            </label>
            <input
              type="text"
              required
              value={formData.establishedYear}
              onChange={(e) => handleInputChange('establishedYear', e.target.value)}
              placeholder="1984"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Two Column Layout for Language and Schedule */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Language */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Language
            </label>
            <select
              required
              value={formData.language}
              onChange={(e) => handleInputChange('language', e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white appearance-none cursor-pointer"
            >
              <option value="">Select Language</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Tamil">Tamil</option>
              <option value="Telugu">Telugu</option>
              <option value="Kannada">Kannada</option>
              <option value="Malayalam">Malayalam</option>
              <option value="Bengali">Bengali</option>
              <option value="Marathi">Marathi</option>
              <option value="Gujarati">Gujarati</option>
              <option value="Punjabi">Punjabi</option>
            </select>
          </div>

          {/* Schedule */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Schedule
            </label>
            <select
              required
              value={formData.schedule}
              onChange={(e) => handleInputChange('schedule', e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white appearance-none cursor-pointer"
            >
              <option value="">Select Schedule</option>
              <option value="Daily">Daily</option>
              <option value="Daily Morning">Daily Morning</option>
              <option value="Daily Evening">Daily Evening</option>
              <option value="Weekly">Weekly</option>
              <option value="Bi-Weekly">Bi-Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </div>
        </div>

        {/* Two Column Layout for Readership and Circulation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Readership */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Readership
            </label>
            <input
              type="text"
              required
              value={formData.readership}
              onChange={(e) => handleInputChange('readership', e.target.value)}
              placeholder="1.2 Million"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>

          {/* Circulation */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Circulation
            </label>
            <input
              type="text"
              required
              value={formData.circulation}
              onChange={(e) => handleInputChange('circulation', e.target.value)}
              placeholder="450,000"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Description
          </label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Leading Kannada newspaper with extensive reach across Karnataka. Specializing in breaking news, politics, and business coverage."
            rows={4}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white resize-none placeholder:text-gray-400"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          {!isInitialSetup && (
            <button
              type="button"
              onClick={handleDiscard}
              disabled={!hasChanges}
              className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-2 border-gray-300 dark:border-gray-700 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <X className="w-5 h-5" />
              Discard Changes
            </button>
          )}
          
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="w-5 h-5 border-2 border-white dark:border-gray-900 border-t-transparent rounded-full animate-spin" />
                {isInitialSetup ? 'Saving...' : 'Updating...'}
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                {isInitialSetup ? 'Save Settings' : 'Update Settings'}
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}