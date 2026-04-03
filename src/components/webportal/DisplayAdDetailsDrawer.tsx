// components/webportal/DisplayAdDetailsDrawer.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, Globe, Calendar, Zap} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WebPortal } from '@/lib/api/webportals';
import {
  adTypeAPI,
  targetingAPI,
  campaignDurationAPI,
  premiumAdOnAPI,
  type AdType,
  type Targeting,
  type CampaignDuration,
  type PremiumAdOn,
} from '@/lib/api/webportals';
import toast from 'react-hot-toast';

interface DisplayAdDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  portal: WebPortal | null;
}

export function DisplayAdDetailsDrawer({ open, onClose, portal }: DisplayAdDetailsDrawerProps) {
  const [selectedPackages, setSelectedPackages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  
  // API Data
  const [displayPackages, setDisplayPackages] = useState<AdType[]>([]);
  const [campaignDurations, setCampaignDurations] = useState<CampaignDuration[]>([]);
  const [deviceTargetingOptions, setDeviceTargetingOptions] = useState<Targeting[]>([]);
  const [premiumAddOns, setPremiumAddOns] = useState<PremiumAdOn[]>([]);
  
  // Configuration states
  const [selectedCampaignDuration, setSelectedCampaignDuration] = useState<string>('');
  const [selectedDeviceTargeting, setSelectedDeviceTargeting] = useState<string[]>([]);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);

  // Load data from API
  useEffect(() => {
    if (open && portal) {
      loadDisplayAdData();
    }
  }, [open, portal]);

  const loadDisplayAdData = async () => {
    setLoading(true);
    try {
      // Load all data in parallel
      const [packages, durations, devices, addOns] = await Promise.all([
        adTypeAPI.getAll('display_ads'),
        campaignDurationAPI.getAll('display_ads'),
        targetingAPI.getAll({ category: 'display_ads', targeting_type: 'device' }),
        premiumAdOnAPI.getAll('display_ads'),
      ]);

      setDisplayPackages(packages);
      setCampaignDurations(durations);
      setDeviceTargetingOptions(devices);
      setPremiumAddOns(addOns);

      // Set default selections
      if (durations.length > 0) setSelectedCampaignDuration(durations[0].id);

      console.log('✅ Display ad data loaded successfully', {
        packages: packages.length,
        durations: durations.length,
        devices: devices.length,
        addOns: addOns.length,
      });
    } catch (error) {
      console.error('❌ Error loading display ad data:', error);
      toast.error('Failed to load display ad options. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!portal) return null;

  // Get language display
  const languageDisplay = portal.languages?.map(lang => lang.name).join(', ') || 'Not specified';

  const togglePackage = (packageId: string) => {
    setSelectedPackages(prev => 
      prev.includes(packageId) 
        ? prev.filter(id => id !== packageId)
        : [...prev, packageId]
    );
  };

  const removePackage = (packageId: string) => {
    setSelectedPackages(prev => prev.filter(id => id !== packageId));
  };

  const toggleDeviceTarget = (deviceId: string) => {
    setSelectedDeviceTargeting(prev =>
      prev.includes(deviceId)
        ? prev.filter(id => id !== deviceId)
        : [...prev, deviceId]
    );
  };

  const toggleAddOn = (addOnId: string) => {
    setSelectedAddOns(prev =>
      prev.includes(addOnId)
        ? prev.filter(id => id !== addOnId)
        : [...prev, addOnId]
    );
  };

  const calculatePrice = () => {
    if (selectedPackages.length === 0) return 0;
    
    let totalPrice = 0;
    
    selectedPackages.forEach(pkgId => {
      const pkg = displayPackages.find(p => p.id === pkgId);
      let price = parseFloat(pkg?.base_price || '0');
      
      // Campaign duration discount
      const duration = campaignDurations.find(d => d.id === selectedCampaignDuration);
      if (duration) {
        const discount = parseFloat(duration.discount);
        price = price * (1 - discount / 100);
      }
      
      // Device targeting multipliers
      selectedDeviceTargeting.forEach(deviceId => {
        const device = deviceTargetingOptions.find(d => d.id === deviceId);
        if (device) {
          price *= (1 + parseFloat(device.price_multiplier) / 100);
        }
      });
      
      // Add-ons
      selectedAddOns.forEach(addOnId => {
        const addOn = premiumAddOns.find(a => a.id === addOnId);
        if (addOn) {
          price *= (1 + parseFloat(addOn.price_multiplier) / 100);
        }
      });
      
      totalPrice += price;
    });
    
    return Math.round(totalPrice);
  };

  const getSelectedDuration = () => {
    return campaignDurations.find(d => d.id === selectedCampaignDuration);
  };

  const handleAddToCart = () => {
    if (selectedPackages.length === 0) {
      toast.error('Please select at least one display ad package');
      return;
    }

    // Create cart item data
    const cartItem = {
      portal,
      selectedPackages: selectedPackages.map(pkgId => 
        displayPackages.find(p => p.id === pkgId)
      ),
      configuration: {
        campaignDuration: getSelectedDuration(),
        deviceTargeting: selectedDeviceTargeting.map(id => 
          deviceTargetingOptions.find(d => d.id === id)
        ),
        addOns: selectedAddOns.map(id => 
          premiumAddOns.find(a => a.id === id)
        ),
      },
      totalPrice: calculatePrice(),
    };

    // TODO: Add to cart logic here
    console.log('Adding to cart:', cartItem);
    toast.success('Added to cart successfully!');
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 right-0 w-full sm:w-[640px] lg:w-[900px] xl:w-[1100px] bg-gray-100 shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex-shrink-0 bg-white border-b border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-xl font-bold text-gray-900">{portal.name}</h2>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {parseInt(portal.est_view || '0').toLocaleString()} Views
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium">Impact: {portal.impact || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1.5 bg-gray-100 rounded-lg">
                      <div className="text-xs text-gray-600 mb-0.5 flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        Languages
                      </div>
                      <div className="text-sm font-semibold text-gray-900">{languageDisplay}</div>
                    </div>
                    <div className="px-3 py-1.5 bg-gray-100 rounded-lg">
                      <div className="text-xs text-gray-600 mb-0.5">Impact Score</div>
                      <div className="text-sm font-semibold text-gray-900">{portal.impact || 'N/A'}</div>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Content - Two Separate Sections */}
            <div className="flex-1 overflow-hidden flex gap-4 p-4">
              {/* LEFT SECTION - Configure Display Ad */}
              <div className="flex-1 bg-white rounded-lg overflow-y-auto">
                <div className="p-6">
                  <div className="mb-6">
                    <h3 className="text-base font-bold text-gray-900 mb-1">Configure Display Ad</h3>
                  </div>

                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                        <h4 className="text-sm font-semibold text-gray-900">Select banner types</h4>
                      </div>

                      {displayPackages.length === 0 ? (
                        <div className="text-center py-8 text-sm text-gray-500">
                          No display ad packages available
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {displayPackages.map((pkg) => (
                            <div
                              key={pkg.id}
                              className={cn(
                                "border rounded-lg p-4 cursor-pointer transition-all",
                                selectedPackages.includes(pkg.id)
                                  ? "border-blue-500 bg-blue-50/50"
                                  : "border-gray-200 hover:border-gray-300 bg-white"
                              )}
                              onClick={() => togglePackage(pkg.id)}
                            >
                              <div className="mb-3">
                                <h5 className="text-sm font-semibold text-gray-900 mb-1.5">{pkg.name}</h5>
                                <p className="text-xs text-gray-600 leading-relaxed">{pkg.description}</p>
                              </div>

                              {/* Use Cases */}
                              {pkg.use_case && (
                                <div className="mb-3">
                                  <div className="flex items-center gap-1.5 mb-1.5">
                                    <span className="text-blue-600 text-xs">💡</span>
                                    <span className="text-xs font-semibold text-gray-700">Use Cases:</span>
                                  </div>
                                  <div className="text-xs text-blue-600 leading-relaxed">
                                    {pkg.use_case}
                                  </div>
                                </div>
                              )}

                              {/* Required Assets */}
                              {pkg.content_requirement.length > 0 && (
                                <div className="mb-3">
                                  <div className="flex items-center gap-1.5 mb-2">
                                    <span className="text-orange-600 text-xs">📋</span>
                                    <span className="text-xs font-semibold text-gray-700">Required Assets:</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {pkg.content_requirement.map((req) => (
                                      <span
                                        key={req.id}
                                        className="px-2 py-1 bg-gray-100 border border-gray-200 rounded text-xs text-gray-700"
                                      >
                                        {req.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Dimensions and Price */}
                              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                                <div>
                                  <div className="text-xs text-gray-500 mb-0.5">Dimensions</div>
                                  <div className="text-xs font-semibold text-gray-900">
                                    {pkg.dimensions || 'Standard'}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-xs text-gray-500 mb-0.5">Base Price</div>
                                  <div className="text-sm font-bold text-gray-900">
                                    ₹{parseFloat(pkg.base_price).toLocaleString('en-IN')}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT SECTION - Configuration Panel */}
              <div className="w-[400px] flex-shrink-0 space-y-4 overflow-y-auto pb-4">
                {/* Campaign Duration */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <h3 className="text-sm font-semibold text-gray-900">Campaign Duration</h3>
                  </div>
                  
                  {campaignDurations.length > 0 ? (
                    <>
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-2">
                        <div className="text-sm font-medium text-gray-900 mb-0.5">
                          {getSelectedDuration()?.days || 0} Days Campaign
                        </div>
                        <div className="text-xs text-gray-600">
                          {getSelectedDuration() && `${getSelectedDuration()?.discount}% discount applied`}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {campaignDurations.map((duration) => (
                          <button
                            key={duration.id}
                            onClick={() => setSelectedCampaignDuration(duration.id)}
                            className={cn(
                              "px-2 py-2 text-xs font-medium rounded-lg border transition-colors",
                              selectedCampaignDuration === duration.id
                                ? "bg-purple-600 text-white border-purple-600"
                                : "bg-white text-gray-700 border-gray-200 hover:border-purple-300"
                            )}
                          >
                            {duration.days}d
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-gray-500">No duration options available</div>
                  )}
                </div>

                {/* Device Targeting */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Globe className="w-4 h-4 text-purple-600" />
                    <h3 className="text-sm font-semibold text-gray-900">Device Targeting</h3>
                  </div>
                  {deviceTargetingOptions.length > 0 ? (
                    <div className="space-y-2">
                      {deviceTargetingOptions.map((device) => (
                        <label
                          key={device.id}
                          className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:border-purple-300 transition-colors"
                        >
                          <div className="flex items-center justify-between flex-1">
                            <span className="text-sm font-medium text-gray-900">{device.name}</span>
                            <span className="text-xs text-green-600 font-medium mr-3">
                              +{device.price_multiplier}%
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={selectedDeviceTargeting.includes(device.id)}
                            onChange={() => toggleDeviceTarget(device.id)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
                          />
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">No device targeting options available</div>
                  )}
                  <p className="text-xs text-blue-600 mt-3 flex items-start gap-1 bg-blue-50 p-2 rounded">
                    <span>💡</span>
                    <span>Select one or more devices for targeted advertising</span>
                  </p>
                </div>

                {/* Premium Add-ons */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Zap className="w-4 h-4 text-purple-600" />
                    <h3 className="text-sm font-semibold text-gray-900">Premium Add-ons</h3>
                  </div>
                  {premiumAddOns.length > 0 ? (
                    <div className="space-y-2">
                      {premiumAddOns.map((addOn) => (
                        <label
                          key={addOn.id}
                          className="flex items-start p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:border-purple-300 transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={selectedAddOns.includes(addOn.id)}
                            onChange={() => toggleAddOn(addOn.id)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 mt-0.5 mr-3"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-900">{addOn.name}</span>
                              <span className="text-xs text-green-600 font-medium">+{addOn.price_multiplier}%</span>
                            </div>
                            <div className="text-xs text-gray-600">{addOn.description}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">No add-ons available</div>
                  )}
                </div>

                {/* Selected Packages */}
                {selectedPackages.length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">
                      Selected Packages ({selectedPackages.length})
                    </h3>
                    <div className="space-y-2">
                      {selectedPackages.map((pkgId) => {
                        const pkg = displayPackages.find(p => p.id === pkgId);
                        return (
                          <div
                            key={pkgId}
                            className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg group"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-blue-500 text-sm">🎨</span>
                              <span className="text-sm text-gray-900 font-medium">
                                {pkg?.name || 'Display Ad'}
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removePackage(pkgId);
                              }}
                              className="text-gray-400 hover:text-red-600 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Configuration Summary */}
                {selectedPackages.length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-semibold text-gray-900">Configuration Summary</h3>
                      <span className="text-xs text-gray-500">Calculated</span>
                    </div>
                    <div className="text-xs text-gray-600 mb-4">
                      Base ({selectedPackages.length} package{selectedPackages.length > 1 ? 's' : ''})
                    </div>
                    
                    <div className="mb-1">
                      <div className="text-sm text-gray-600 mb-2">Total Price</div>
                      <div className="flex items-center justify-between">
                        <div className="text-3xl font-bold text-gray-900">
                          ₹{(calculatePrice() / 1000).toFixed(1)}K
                        </div>
                        <span className="px-2.5 py-1 bg-purple-600 text-white text-xs font-semibold rounded">
                          {getSelectedDuration()?.days || 0}d Campaign
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Add Button */}
                {selectedPackages.length > 0 && (
                  <button 
                    onClick={handleAddToCart}
                    className="w-full py-3.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span className="text-lg">+</span>
                    <span>Add ₹{(calculatePrice() / 1000).toFixed(0)},000</span>
                  </button>
                )}

                {/* Warning Message */}
                {selectedPackages.length === 0 && !loading && (
                  <div className="text-center py-8 text-sm text-gray-500">
                    Please select at least one display ad package
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
