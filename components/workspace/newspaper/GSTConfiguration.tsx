// components/workspace/newspaper/GSTConfiguration.tsx

'use client';

import { useState, useEffect } from 'react';
import { Save, Info } from 'lucide-react';
import { motion } from 'framer-motion';

interface GSTConfigurationProps {
  onSave?: (gstRate: number) => void;
  initialGSTRate?: number;
}

export function GSTConfiguration({ 
  onSave, 
  initialGSTRate = 5 
}: GSTConfigurationProps) {
  const [gstRate, setGstRate] = useState(initialGSTRate);
  const [multiplier, setMultiplier] = useState(1.05);
  const [exampleCost, setExampleCost] = useState(100000);
  const [gstAmount, setGstAmount] = useState(5000);
  const [totalAmount, setTotalAmount] = useState(105000);

  useEffect(() => {
    // Calculate multiplier
    const mult = 1 + (gstRate / 100);
    setMultiplier(mult);

    // Calculate example amounts
    const gst = (exampleCost * gstRate) / 100;
    const total = exampleCost + gst;
    setGstAmount(gst);
    setTotalAmount(total);
  }, [gstRate, exampleCost]);

  const handleSave = () => {
    if (onSave) {
      onSave(gstRate);
    }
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
          GST Configuration
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Set the Goods and Services Tax rate for ad bookings
        </p>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Calculation Note */}
        <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg">
          <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-900 dark:text-blue-100">
            <span className="font-semibold">Calculation Note:</span> GST is applied on top of the final calculated price (Base Price × Position × Day). 
            Total Payable = Final Price + (Final Price × GST Rate / 100).
          </div>
        </div>

        {/* GST Rate Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            GST Rate (%)
          </label>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-xs">
              <input
                type="number"
                value={gstRate}
                onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)}
                min="0"
                max="100"
                step="0.01"
                className="w-full px-4 py-3 pr-12 text-lg font-bold text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-lg font-bold text-gray-500 dark:text-gray-400">
                %
              </span>
            </div>
            
            <div className="px-6 py-3 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-700 rounded-lg">
              <div className="text-xs text-blue-600 dark:text-blue-400 font-semibold mb-1">
                Multiplier
              </div>
              <div className="text-lg font-bold text-blue-700 dark:text-blue-300">
                {multiplier.toFixed(2)}x
              </div>
            </div>
          </div>
        </div>

        {/* Example Calculation */}
        <div className="pt-4 border-t-2 border-gray-200 dark:border-gray-800">
          <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Example Calculation:
          </div>
          <div className="flex items-center gap-3 text-lg flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-gray-600 dark:text-gray-400 font-medium">Cost</span>
              <span className="font-bold text-gray-900 dark:text-white">
                ₹{exampleCost.toLocaleString('en-IN')}
              </span>
            </div>
            <span className="text-gray-400 dark:text-gray-600 font-medium">+</span>
            <div className="flex items-center gap-2">
              <span className="text-gray-600 dark:text-gray-400 font-medium">GST</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">
                ₹{gstAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <span className="text-gray-400 dark:text-gray-600 font-medium">=</span>
            <div className="flex items-center gap-2">
              <span className="text-gray-600 dark:text-gray-400 font-semibold">Total</span>
              <span className="font-bold text-green-600 dark:text-green-400 text-xl">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-sm hover:shadow-md"
          >
            <Save className="w-5 h-5" />
            Save Changes
          </button>
        </div>
      </div>
    </motion.div>
  );
}