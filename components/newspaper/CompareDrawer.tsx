'use client';

import { X, Bookmark, ShoppingCart } from 'lucide-react';
import { useCompare } from '@/contexts/CompareContext';
import { useCart } from '@/contexts/CartContext';
import { useSaved } from '@/contexts/SavedContext';
import { useEffect, useState } from 'react';
import { adFormatsAPI, AdFormat } from '@/lib/api/adFormats';
import { adPositionsAPI, AdPosition } from '@/lib/api/adPositions';
import { pricingRulesAPI, DailyPricing } from '@/lib/api/pricingRules';
import { newsAgencyAPI, NewsAgency } from '@/lib/api/newsAgency';
import toast from 'react-hot-toast';

interface CompareDrawerProps {
  open: boolean;
  onClose: () => void;
}

const DAYS_MAP = [
  { id: 'Monday', short: 'Mon' },
  { id: 'Tuesday', short: 'Tue' },
  { id: 'Wednesday', short: 'Wed' },
  { id: 'Thursday', short: 'Thu' },
  { id: 'Friday', short: 'Fri' },
  { id: 'Saturday', short: 'Sat' },
  { id: 'Sunday', short: 'Sun' },
];

export function CompareDrawer({ open, onClose }: CompareDrawerProps) {
  const { compareList, removeFromCompare } = useCompare();
  const { addToCart } = useCart();
  const { addToSaved, isSaved } = useSaved();

  // State for API data
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const [dailyPricing, setDailyPricing] = useState<DailyPricing[]>([]);
  const [newspaperDetails, setNewspaperDetails] = useState<Record<string, NewsAgency>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load data when drawer opens
  useEffect(() => {
    if (open && compareList.length > 0) {
      loadComparisonData();
    }
  }, [open, compareList]);

  const loadComparisonData = async () => {
    setIsLoading(true);
    try {
      console.log('📊 Loading comparison data...');

      // Load all data in parallel
      const [formatsData, positionsData, pricingData] = await Promise.all([
        adFormatsAPI.getAll(),
        adPositionsAPI.getAll(),
        pricingRulesAPI.getDailyPricing(),
      ]);

      setFormats(formatsData);
      setPositions(positionsData);
      setDailyPricing(pricingData);

      // Load details for each newspaper
      const detailsPromises = compareList.map((newspaper) =>
        newsAgencyAPI.getDetails(newspaper.id).then((details) => ({
          id: newspaper.id,
          details,
        }))
      );

      const detailsResults = await Promise.all(detailsPromises);
      const detailsMap: Record<string, NewsAgency> = {};
      detailsResults.forEach((result) => {
        if (result.details) {
          detailsMap[result.id] = result.details;
        }
      });

      setNewspaperDetails(detailsMap);
      console.log('✅ Comparison data loaded:', {
        formats: formatsData.length,
        positions: positionsData.length,
        pricing: pricingData.length,
        newspapers: Object.keys(detailsMap).length,
      });
    } catch (error) {
      console.error('❌ Error loading comparison data:', error);
      toast.error('Failed to load comparison data');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate price with multipliers
  const calculatePrice = (
    basePrice: number,
    formatId: string,
    positionId: string,
    dayKey: string
  ) => {
    const format = formats.find((f) => f.id.toString() === formatId);
    const position = positions.find((p) => p.id === positionId);
    const day = dailyPricing.find((d) => d.day_of_week === dayKey);

    const formatPrice = format?.price || basePrice;
    const positionMultiplier = position?.price_multiplier || 1;
    const dayMultiplier = day?.multiplier || 1;

    return Math.round(formatPrice * positionMultiplier * dayMultiplier);
  };

  // Get day pricing badge
  const getDayBadge = (dayKey: string) => {
    const day = dailyPricing.find((d) => d.day_of_week === dayKey);
    const multiplier = day?.multiplier || 1;

    if (multiplier === 1.0) {
      return { label: 'Base', color: 'bg-gray-100 text-gray-700' };
    } else if (multiplier <= 1.1) {
      return { label: `+${Math.round((multiplier - 1) * 100)}%`, color: 'bg-green-100 text-green-700' };
    } else if (multiplier <= 1.25) {
      return { label: `+${Math.round((multiplier - 1) * 100)}%`, color: 'bg-orange-100 text-orange-700' };
    } else {
      return { label: `+${Math.round((multiplier - 1) * 100)}%`, color: 'bg-orange-100 text-orange-600' };
    }
  };

  // Find best value (lowest base price)
  const bestValueIndex = compareList.reduce((bestIdx, curr, idx, arr) => {
    const currPrice = curr.starting_price || curr.base_price || 0;
    const bestPrice = arr[bestIdx].starting_price || arr[bestIdx].base_price || 0;
    return currPrice < bestPrice ? idx : bestIdx;
  }, 0);

  // Handle add to cart
  const handleAddToCart = async (newspaper: NewsAgency) => {
    const defaultFormat = formats[0];
    const defaultPosition = positions[0];

    if (!defaultFormat || !defaultPosition) {
      toast.error('Format or position data not available');
      return;
    }

    await addToCart({
      newspaper_id: newspaper.id,
      newspaper_name: newspaper.name,
      newspaper_description: newspaper.description,
      format: defaultFormat.id.toString(),
      format_id: defaultFormat.id.toString(),
      format_display: defaultFormat.name || defaultFormat.category,
      position: defaultPosition.id,
      position_id: defaultPosition.id,
      position_display: defaultPosition.name,
      selected_days: ['Mon'],
      insertions: 1,
      base_price: defaultFormat.price || newspaper.starting_price || 0,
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
                {compareList.map((newspaper, index) => (
                  <div
                    key={newspaper.id}
                    className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden relative"
                  >
                    {/* Best Value Badge */}
                    {index === bestValueIndex && (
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
                    <div className="h-32 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl">
                      📰
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 text-base mb-2 pr-8">{newspaper.name}</h3>

                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Starting Price</span>
                          <span className="font-semibold text-gray-900">
                            ₹{(newspaper.starting_price || newspaper.base_price || 0).toLocaleString('en-IN')}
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
                            isSaved(newspaper.id)
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5 inline mr-1" />
                          {isSaved(newspaper.id) ? 'Saved' : 'Save'}
                        </button>
                        <button
                          onClick={() => handleAddToCart(newspaper)}
                          className="flex-1 py-2 px-3 bg-black text-white rounded-md text-xs font-medium hover:bg-gray-800 transition-colors"
                        >
                          <ShoppingCart className="w-3.5 h-3.5 inline mr-1" />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Key Metrics Comparison */}
              <div className="mb-6">
                <h3 className="text-base font-bold text-gray-900 mb-3">📊 Key Metrics Comparison</h3>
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
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">Base Price</td>
                        {compareList.map((newspaper) => (
                          <td key={newspaper.id} className="px-4 py-3 text-sm text-center font-semibold text-gray-900">
                            ₹{(newspaper.starting_price || newspaper.base_price || 0).toLocaleString('en-IN')}
                          </td>
                        ))}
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
                            {newspaper.language || 'English, Hindi'}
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
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Format-wise Pricing Comparison */}
              <div className="mb-6">
                <h3 className="text-base font-bold text-gray-900 mb-3">💰 Format-wise Pricing Comparison</h3>
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Format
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
                      {formats.slice(0, 5).map((format) => (
                        <tr key={format.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {format.name || format.category}
                            {format.dimensions && (
                              <span className="block text-xs text-gray-500">{format.dimensions}</span>
                            )}
                          </td>
                          {compareList.map((newspaper) => {
                            const basePrice = newspaper.starting_price || newspaper.base_price || 0;
                            const price = format.price || basePrice;
                            return (
                              <td key={newspaper.id} className="px-4 py-3 text-sm text-center font-semibold text-gray-900">
                                ₹{price.toLocaleString('en-IN')}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Day-wise Pricing */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-3">📅 Day-wise Pricing</h3>
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Day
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
                      {DAYS_MAP.map((day) => {
                        const badge = getDayBadge(day.id);
                        return (
                          <tr key={day.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                              {day.id}
                              <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${badge.color}`}>
                                {badge.label}
                              </span>
                            </td>
                            {compareList.map((newspaper) => {
                              const basePrice = newspaper.starting_price || newspaper.base_price || 120000;
                              const defaultFormat = formats[0]?.id.toString() || '1';
                              const defaultPosition = positions[0]?.id || '1';
                              const price = calculatePrice(basePrice, defaultFormat, defaultPosition, day.id);
                              return (
                                <td key={newspaper.id} className="px-4 py-3 text-sm text-center font-semibold text-gray-900">
                                  ₹{price.toLocaleString('en-IN')}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}