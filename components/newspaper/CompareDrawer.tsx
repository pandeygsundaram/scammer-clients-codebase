// components/radio/CompareDrawer.tsx
'use client';

import { X, Bookmark, ShoppingCart } from 'lucide-react';
import { useRadioCompare } from '@/contexts/RadioCompareContext';
import { useCart } from '@/contexts/CartContext';
import { useSaved } from '@/contexts/SavedContext';
import { useEffect } from 'react';
import { TransformedRadioStation } from '@/lib/api/radio';
import Image from 'next/image';

interface CompareDrawerProps {
  open: boolean;
  onClose: () => void;
}

interface CartItem {
  newspaper_id: string;
  newspaper_name: string;
  newspaper_description: string;
  format: string;
  format_id: string;
  format_display: string;
  position: string;
  position_id: string;
  position_display: string;
  selected_days: string[];
  insertions: number;
  base_price: number;
}

export function CompareDrawer({ open, onClose }: CompareDrawerProps) {
  const { compareList, removeFromCompare } = useRadioCompare();
  const { addToCart } = useCart();
  const { addToSaved, isSaved } = useSaved();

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

  // Find best value (lowest price per reach)
  const getBestValueIndex = () => {
    if (compareList.length < 2) return -1;
    
    return compareList.reduce((bestIdx, curr, idx, arr) => {
      const currRatio = curr.price / parseFloat(curr.reach.replace(/[^\d.]/g, ''));
      const bestRatio = arr[bestIdx].price / parseFloat(arr[bestIdx].reach.replace(/[^\d.]/g, ''));
      return currRatio < bestRatio ? idx : bestIdx;
    }, 0);
  };

  const bestValueIndex = getBestValueIndex();

  const handleAddToCart = async (station: TransformedRadioStation) => {
    // Convert TransformedRadioStation to CartItem format
    const cartItem: CartItem = {
      newspaper_id: station.id,
      newspaper_name: station.name,
      newspaper_description: station.description || `${station.type} - ${station.city}`,
      format: 'Spot Ad',
      format_id: 'spot-ad',
      format_display: '10s Spot',
      position: station.slot,
      position_id: station.slot.toLowerCase().replace(/\s+/g, '-'),
      position_display: station.slot,
      selected_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      insertions: 1,
      base_price: station.price,
    };
    
    await addToCart(cartItem);
  };

  if (!open) return null;
  
  if (compareList.length === 0) {
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
        <div className="fixed inset-y-0 right-0 w-full max-w-6xl bg-white shadow-2xl z-50 flex flex-col">
          <div className="p-8 flex items-center justify-center flex-1">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No stations to compare</h3>
              <p className="text-gray-600">Add radio stations to comparison to see the details</p>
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
              <div className="text-6xl mb-4">📻</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Add more stations</h3>
              <p className="text-gray-600">At least 2 radio stations are required for comparison</p>
              <p className="text-sm text-gray-500 mt-2">Currently selected: {compareList[0].name}</p>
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
              <h2 className="text-lg font-bold text-gray-900">Compare Radio Stations</h2>
              <p className="text-sm text-gray-600 mt-0.5">
                Comparing {compareList.length} station{compareList.length > 1 ? 's' : ''}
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
          <div className="p-6">
            {/* Station Cards */}
            <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: `repeat(${compareList.length}, minmax(0, 1fr))` }}>
              {compareList.map((station, index) => {
                return (
                  <div
                    key={station.id}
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
                      onClick={() => removeFromCompare(station.id)}
                      className="absolute top-3 right-3 z-10 bg-white rounded-full p-1.5 shadow-md hover:bg-red-50 transition-colors"
                    >
                      <X className="w-4 h-4 text-gray-600" />
                    </button>

                    {/* Image */}
                    <div className="h-32 bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center relative overflow-hidden">
                      {station.imageUrl ? (
                        <Image
                          src={station.imageUrl}
                          alt={station.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <span className="text-white text-4xl">📻</span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 text-base mb-2 pr-8">{station.name}</h3>
                      <p className="text-xs text-gray-600 mb-3">
                        {station.description || `${station.type} - ${station.city}`}
                      </p>

                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Price</span>
                          <span className="font-bold text-purple-600">
                            ₹{station.price.toLocaleString('en-IN')}
                          </span>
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
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Slot</span>
                          <span className="font-semibold text-gray-900">
                            {station.slot}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => addToSaved(station)}
                          className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                            isSaved(station.id)
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5 inline mr-1" />
                          {isSaved(station.id) ? 'Saved' : 'Save'}
                        </button>
                        <button
                          onClick={() => handleAddToCart(station)}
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
                      {compareList.map((station) => (
                        <th
                          key={station.id}
                          className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider"
                        >
                          {station.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50 bg-purple-50">
                      <td className="px-4 py-3 text-sm font-bold text-gray-900">
                        Price (10s spot)
                      </td>
                      {compareList.map((station) => (
                        <td key={station.id} className="px-4 py-3 text-sm text-center font-bold text-purple-600">
                          ₹{station.price.toLocaleString('en-IN')}
                        </td>
                      ))}
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Reach</td>
                      {compareList.map((station) => (
                        <td key={station.id} className="px-4 py-3 text-sm text-center text-gray-700">
                          {station.reach}
                        </td>
                      ))}
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Frequency</td>
                      {compareList.map((station) => (
                        <td key={station.id} className="px-4 py-3 text-sm text-center text-gray-700">
                          {station.frequency}
                        </td>
                      ))}
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Language</td>
                      {compareList.map((station) => (
                        <td key={station.id} className="px-4 py-3 text-sm text-center text-gray-700">
                          {station.language}
                        </td>
                      ))}
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">City</td>
                      {compareList.map((station) => (
                        <td key={station.id} className="px-4 py-3 text-sm text-center text-gray-700">
                          {station.city}
                        </td>
                      ))}
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Time Slot</td>
                      {compareList.map((station) => (
                        <td key={station.id} className="px-4 py-3 text-sm text-center text-gray-700">
                          {station.slot}
                        </td>
                      ))}
                    </tr>
                    {compareList.some(s => s.listeners) && (
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">Listeners</td>
                        {compareList.map((station) => (
                          <td key={station.id} className="px-4 py-3 text-sm text-center text-gray-700">
                            {station.listeners ? `${station.listeners}M` : 'N/A'}
                          </td>
                        ))}
                      </tr>
                    )}
                    {compareList.some(s => s.rating) && (
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">Rating</td>
                        {compareList.map((station) => (
                          <td key={station.id} className="px-4 py-3 text-sm text-center text-gray-700">
                            {station.rating ? `${station.rating}/5` : 'N/A'}
                          </td>
                        ))}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Price Analysis */}
            {compareList.length > 1 && (
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <h4 className="text-sm font-bold text-gray-900 mb-2">💡 Price Analysis</h4>
                <div className="space-y-1 text-sm text-gray-700">
                  {(() => {
                    const prices = compareList.map(s => s.price);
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
                        <p>• Maximum savings: <span className="font-semibold text-purple-600">₹{priceDiff.toLocaleString('en-IN')} ({savingsPercent}%)</span></p>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}