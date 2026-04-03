'use client';

import { X, Bookmark, ShoppingCart } from 'lucide-react';
import { useNewspaperStore } from '@/features/newspaper/store/useNewspaperStore';
import { useSavedStore } from '@/store/useSavedStore';
import { useCartStore } from '@/store/useCartStore';
import { useEffect, useState } from 'react';
import { compareMedia, CompareMediaResponse } from '@/lib/api/config';
import { NewsAgency } from '@/features/newspaper/api/newsAgency';
import toast from 'react-hot-toast';
import Image from 'next/image';

interface CompareDrawerProps {
  open: boolean;
  onClose: () => void;
}

// Day mapping for API (UI day name -> API format)
const DAY_MAP: Record<string, string> = {
  'Monday': 'mon',
  'Tuesday': 'tue',
  'Wednesday': 'wed',
  'Thursday': 'thu',
  'Friday': 'fri',
  'Saturday': 'sat',
  'Sunday': 'sun',
};

const DAYS_UI = Object.keys(DAY_MAP);

export function CompareDrawer({ open, onClose }: CompareDrawerProps) {
  const { compareList, removeFromCompare } = useNewspaperStore();
  const { addToCart } = useCartStore();
  const { savedItems, addToSaved, isSaved } = useSavedStore();

  // State for comparison data
  const [comparisonData, setComparisonData] = useState<CompareMediaResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Filters for comparison
  const [selectedFormat, setSelectedFormat] = useState<string>('Full Page');
  const [selectedPosition, setSelectedPosition] = useState<string>('Main');
  const [selectedDay, setSelectedDay] = useState<string>('Monday');

  // Load comparison data when drawer opens or filters change
  useEffect(() => {
    if (open && compareList.length >= 2) {
      loadComparisonData();
    }
  }, [open, compareList, selectedFormat, selectedPosition, selectedDay]);

  const loadComparisonData = async () => {
    setIsLoading(true);
    try {
      console.log('📊 Loading comparison data with filters:', {
        newspapers: compareList.map(n => n.id),
        format: selectedFormat,
        position: selectedPosition,
        day: DAY_MAP[selectedDay],
      });

      const response = await compareMedia({
        print_media: compareList.map(n => String(n.id)),
        ad_format: selectedFormat,
        position: selectedPosition,
        days: DAY_MAP[selectedDay],
      });

      setComparisonData(response);
      console.log('✅ Comparison data loaded:', response);
      
    } catch (error) {
      console.error('❌ Error loading comparison data:', error);
      toast.error('Failed to load comparison data');
      setComparisonData(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Find best value (lowest compared price)
  const getBestValueIndex = () => {
    if (!comparisonData?.data?.newspapers) return -1;
    
    return comparisonData.data.newspapers.reduce((bestIdx, curr, idx, arr) => {
      const currPrice = curr.compared_price || 0;
      const bestPrice = arr[bestIdx]?.compared_price || 0;
      return currPrice < bestPrice ? idx : bestIdx;
    }, 0);
  };

  // Handle add to cart
  const handleAddToCart = async (newspaper: NewsAgency, comparedPrice: number) => {
    // Get base price (handle array or single value)
    const basePrice = Array.isArray(newspaper.starting_price)
      ? newspaper.starting_price[0] || 0
      : newspaper.starting_price || 0;

    // Use compared price if available, otherwise use base price
    const finalBasePrice = comparedPrice || basePrice;

    await addToCart({
      newspaper_id: newspaper.id,
      newspaper_name: newspaper.name,
      newspaper_description: newspaper.description,
      format: selectedFormat,
      format_id: selectedFormat,
      format_display: selectedFormat,
      position: selectedPosition,
      position_id: selectedPosition,
      position_display: selectedPosition,
      selected_days: [selectedDay.substring(0, 3)],
      insertions: 1,
      base_price: finalBasePrice,
    });
  };

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  if (!open) return null;
  
  if (compareList.length === 0) {
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
        <div className="fixed inset-y-0 right-0 w-full max-w-6xl bg-white shadow-2xl z-50 flex flex-col">
          <div className="p-8 flex items-center justify-center flex-1">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No items to compare</h3>
              <p className="text-gray-600">Add newspapers to comparison to see the details</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (compareList.length === 1) {
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
        <div className="fixed inset-y-0 right-0 w-full max-w-6xl bg-white shadow-2xl z-50 flex flex-col">
          <div className="p-8 flex items-center justify-center flex-1">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Add more newspapers</h3>
              <p className="text-gray-600">At least 2 newspapers are required for comparison</p>
              <p className="text-sm text-gray-500 mt-2">Currently selected: {compareList[0].name}</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  const bestValueIndex = getBestValueIndex();

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 w-full max-w-6xl bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Compare Newspapers</h2>
              <p className="text-sm text-gray-600 mt-0.5">
                Comparing {compareList.length} package{compareList.length > 1 ? 's' : ''}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filters */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Format</label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Full Page">Full Page</option>
                <option value="Half Page">Half Page</option>
                <option value="Quarter Page">Quarter Page</option>
                <option value="Jacket">Jacket</option>
                <option value="Earpiece">Earpiece</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Position</label>
              <select
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Main">Main</option>
                <option value="Front Page">Front Page</option>
                <option value="Back Page">Back Page</option>
                <option value="Inner">Inner</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Day</label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {DAYS_UI.map((day) => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading comparison data...</p>
              </div>
            </div>
          ) : (
            <div className="p-6">
              {/* Package Cards */}
              <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: `repeat(${compareList.length}, minmax(0, 1fr))` }}>
                {compareList.map((newspaper, index) => {
                  const comparedNewspaper = comparisonData?.data?.newspapers?.find(n => n.id === newspaper.id);
                  const comparedPrice = comparedNewspaper?.compared_price || 0;
                  const basePrice = Array.isArray(newspaper.starting_price)
                    ? newspaper.starting_price[0] || 0
                    : newspaper.starting_price || 0;
                  
                  return (
                    <div
                      key={newspaper.id}
                      className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden relative"
                    >
                      {/* Best Value Badge */}
                      {index === bestValueIndex && bestValueIndex >= 0 && (
                        <div className="absolute top-3 left-3 z-10">
                          <span className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
                            🏆 Best Value
                          </span>
                        </div>
                      )}

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCompare(newspaper.id)}
                        className="absolute top-3 right-3 z-10 bg-white rounded-full p-1.5 shadow-md hover:bg-red-50 transition-colors"
                      >
                        <X className="w-4 h-4 text-gray-600" />
                      </button>

                      {/* Image */}
                      <div className="h-32 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center relative overflow-hidden">
                        {newspaper.image ? (
                          <Image
                            src={newspaper.image}
                            alt={newspaper.name}
                            fill
                            className="object-contain p-4"
                            unoptimized={newspaper.image.startsWith('http')}
                          />
                        ) : (
                          <span className="text-white text-4xl">📰</span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 text-base mb-2 pr-8">{newspaper.name}</h3>
                        {newspaper.tagline && (
                          <p className="text-xs text-gray-600 mb-3">{newspaper.tagline}</p>
                        )}

                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Compared Price</span>
                            <span className="font-bold text-blue-600">
                              ₹{comparedPrice.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Base Price</span>
                            <span className="font-semibold text-gray-900">
                              ₹{basePrice.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Circulation</span>
                            <span className="font-semibold text-gray-900">
                              {newspaper.circulation || '2.5L'}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Language</span>
                            <span className="font-semibold text-gray-900">
                              {newspaper.language || 'English'}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => addToSaved(newspaper)}
                            className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                              isSaved(String(newspaper.id))
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5 inline mr-1" />
                            {isSaved(String(newspaper.id)) ? 'Saved' : 'Save'}
                          </button>
                          <button
                            onClick={() => handleAddToCart(newspaper, comparedPrice)}
                            className="flex-1 py-2 px-3 bg-black text-white rounded-md text-xs font-medium hover:bg-gray-800 transition-colors"
                          >
                            <ShoppingCart className="w-3.5 h-3.5 inline mr-1" />
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Comparison Table */}
              <div className="mb-6">
                <h3 className="text-base font-bold text-gray-900 mb-3">📊 Detailed Comparison</h3>
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Metric
                        </th>
                        {compareList.map((newspaper) => (
                          <th
                            key={newspaper.id}
                            className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider"
                          >
                            {newspaper.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr className="hover:bg-gray-50 bg-blue-50">
                        <td className="px-4 py-3 text-sm font-bold text-gray-900">
                          {selectedFormat} - {selectedPosition} - {selectedDay}
                        </td>
                        {compareList.map((newspaper) => {
                          const comparedNewspaper = comparisonData?.data?.newspapers?.find(n => n.id === newspaper.id);
                          const price = comparedNewspaper?.compared_price || 0;
                          return (
                            <td key={newspaper.id} className="px-4 py-3 text-sm text-center font-bold text-blue-600">
                              ₹{price.toLocaleString('en-IN')}
                            </td>
                          );
                        })}
                      </tr>
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">Base Price</td>
                        {compareList.map((newspaper) => {
                          const basePrice = Array.isArray(newspaper.starting_price)
                            ? newspaper.starting_price[0] || 0
                            : newspaper.starting_price || 0;
                          return (
                            <td key={newspaper.id} className="px-4 py-3 text-sm text-center font-semibold text-gray-900">
                              ₹{basePrice.toLocaleString('en-IN')}
                            </td>
                          );
                        })}
                      </tr>
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">Readership</td>
                        {compareList.map((newspaper) => (
                          <td key={newspaper.id} className="px-4 py-3 text-sm text-center text-gray-700">
                            {newspaper.readership || '7.5M'}
                          </td>
                        ))}
                      </tr>
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">Circulation</td>
                        {compareList.map((newspaper) => (
                          <td key={newspaper.id} className="px-4 py-3 text-sm text-center text-gray-700">
                            {newspaper.circulation || '2.5L'}
                          </td>
                        ))}
                      </tr>
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">Language</td>
                        {compareList.map((newspaper) => (
                          <td key={newspaper.id} className="px-4 py-3 text-sm text-center text-gray-700">
                            {newspaper.language || 'English'}
                          </td>
                        ))}
                      </tr>
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">Location</td>
                        {compareList.map((newspaper) => (
                          <td key={newspaper.id} className="px-4 py-3 text-sm text-center text-gray-700">
                            {newspaper.location || 'PAN India'}
                          </td>
                        ))}
                      </tr>
                      {/* Fixed: Check if ANY newspaper has editions before showing row */}
                      {compareList.some(n => n.editions) && (
                        <tr className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">Editions</td>
                          {compareList.map((newspaper) => (
                            <td key={newspaper.id} className="px-4 py-3 text-sm text-center text-gray-700">
                              {newspaper.editions || 1}
                            </td>
                          ))}
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Price Difference Analysis */}
              {comparisonData?.data?.newspapers && comparisonData.data.newspapers.length > 1 && (
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <h4 className="text-sm font-bold text-gray-900 mb-2">💡 Price Analysis</h4>
                  <div className="space-y-1 text-sm text-gray-700">
                    {(() => {
                      const prices = comparisonData.data.newspapers.map(n => n.compared_price || 0);
                      const minPrice = Math.min(...prices);
                      const maxPrice = Math.max(...prices);
                      const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
                      const priceDiff = maxPrice - minPrice;
                      const savingsPercent = ((priceDiff / maxPrice) * 100).toFixed(1);
                      
                      return (
                        <>
                          <p>• Lowest price: <span className="font-semibold text-green-600">₹{minPrice.toLocaleString('en-IN')}</span></p>
                          <p>• Highest price: <span className="font-semibold text-red-600">₹{maxPrice.toLocaleString('en-IN')}</span></p>
                          <p>• Average price: <span className="font-semibold">₹{avgPrice.toLocaleString('en-IN')}</span></p>
                          <p>• Maximum savings: <span className="font-semibold text-blue-600">₹{priceDiff.toLocaleString('en-IN')} ({savingsPercent}%)</span></p>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
