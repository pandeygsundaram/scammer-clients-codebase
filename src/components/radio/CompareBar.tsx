// components/radio/CompareBar.tsx
'use client';

import { GitCompare, X } from 'lucide-react';
import { useRadioCompare } from '@/contexts/RadioCompareContext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export function CompareBar() {
  const { compareList, removeFromCompare, clearCompare } = useRadioCompare();
  const router = useRouter();

  if (compareList.length === 0) return null;

  const handleCompare = () => {
    // Navigate to compare page with selected station IDs
    const ids = compareList.map(station => station.id).join(',');
    router.push(`/radio-ad/compare?stations=${ids}`);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 shadow-2xl z-40 animate-slide-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-2.5 rounded-lg">
              <GitCompare className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="font-semibold text-gray-900">Compare Radio Stations</div>
              <div className="text-sm text-gray-600">
                {compareList.length} of 4 selected
              </div>
            </div>
          </div>

          {/* Compare List */}
          <div className="flex-1 flex items-center gap-3 overflow-x-auto max-w-2xl">
            {compareList.map((item, index) => (
              <div
                key={item.id}
                className="relative flex-shrink-0 bg-gray-50 rounded-lg p-3 border border-gray-200 group hover:border-purple-500 transition-colors"
              >
                <button
                  onClick={() => removeFromCompare(item.id)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded flex items-center justify-center overflow-hidden flex-shrink-0">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        width={48}
                        height={48}
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <span className="text-2xl">📻</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-gray-500 mb-0.5">Station {index + 1}</div>
                    <div className="font-medium text-gray-900 text-sm truncate max-w-[150px]">
                      {item.name}
                    </div>
                    <div className="text-xs text-gray-500">{item.city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={clearCompare}
              className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
            >
              Clear All
            </button>
            <button
              onClick={handleCompare}
              disabled={compareList.length < 2}
              className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
            >
              <GitCompare className="w-4 h-4" />
              Compare ({compareList.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}