'use client';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bookmark, ArrowLeftRight, Share2, FileText, MapPin, Building2, Star, Check, Minus, Plus, Info, ShoppingCart, TrendingUp } from 'lucide-react';
import { Service, ServiceAddOn } from '../types/service';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface ServiceDrawerProps {
  service: Service | null;
  isOpen: boolean;
  onClose: () => void;
}

type TabId = 'details' | 'process' | 'vendor' | 'reviews';

const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'details', label: 'Details & Research', icon: <FileText className="w-4 h-4" /> },
  { id: 'process', label: 'Process', icon: <MapPin className="w-4 h-4" /> },
  { id: 'vendor', label: 'Vendor', icon: <Building2 className="w-4 h-4" /> },
  { id: 'reviews', label: 'Reviews', icon: <Star className="w-4 h-4" /> },
];

export function ServiceDrawer({ service, isOpen, onClose }: ServiceDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabId>('details');
  const [selectedAddOns, setSelectedAddOns] = useState<Record<string, { selected: boolean; quantity: number }>>({});
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const toggleAddOn = (addOnId: string, addOn: ServiceAddOn) => {
    setSelectedAddOns(prev => ({
      ...prev,
      [addOnId]: {
        selected: !prev[addOnId]?.selected,
        quantity: prev[addOnId]?.quantity || addOn.minQuantity || 1,
      },
    }));
  };

  const updateQuantity = (addOnId: string, delta: number, addOn: ServiceAddOn) => {
    setSelectedAddOns(prev => {
      const current = prev[addOnId]?.quantity || addOn.minQuantity || 1;
      const newQuantity = Math.max(addOn.minQuantity || 1, Math.min(addOn.maxQuantity || 999, current + delta));
      return {
        ...prev,
        [addOnId]: {
          selected: prev[addOnId]?.selected ?? false,
          quantity: newQuantity,
        },
      };
    });
  };

  const priceBreakdown = useMemo(() => {
    if (!service) return { basePrice: 0, addOns: [], subtotal: 0, tax: 0, total: 0 };

    const basePrice = service.basePrice;
    const addOnsList = service.addOns
      .filter(addOn => selectedAddOns[addOn.id]?.selected)
      .map(addOn => ({
        name: addOn.name,
        quantity: selectedAddOns[addOn.id]?.quantity || 1,
        price: addOn.price * (selectedAddOns[addOn.id]?.quantity || 1),
      }));

    const addOnsTotal = addOnsList.reduce((sum, item) => sum + item.price, 0);
    const subtotal = basePrice + addOnsTotal;
    const tax = subtotal * 0.18;
    const total = subtotal + tax;

    return { basePrice, addOns: addOnsList, subtotal, tax, total };
  }, [service, selectedAddOns]);

  if (!service) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            className="drawer-panel flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
              <h2 className="text-xl font-bold text-foreground">{service.title}</h2>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <Bookmark className="w-5 h-5 text-muted-foreground" />
                </button>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <ArrowLeftRight className="w-5 h-5 text-muted-foreground" />
                </button>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <Share2 className="w-5 h-5 text-muted-foreground" />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
              {/* Left panel - Service details */}
              <div className="flex-1 overflow-y-auto scrollbar-thin">
                {/* Image gallery */}
                <div className="p-6">
                  <div className="relative rounded-xl overflow-hidden bg-muted">
                    <Image
                    src={service.images?.[currentImageIndex] || service.image}
                    alt={service.title}
                    width={800}
                    height={600}
                     className="w-full h-48 sm:h-64 lg:h-80 object-cover"
                    />
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-sm px-3 py-1 rounded-full">
                      {currentImageIndex + 1} / {service.images?.length || 1}
                    </div>
                  </div>

                  {/* Thumbnails */}
                  {service.images && service.images.length > 1 && (
                    <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                      {service.images.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={cn(
                            'flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-all',
                            currentImageIndex === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                          )}
                        >
                         <Image 
                            src={img} 
                            alt="" 
                            width={80}
                            height={80}
                        className="w-full h-full object-cover" 
                        />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tabs */}
                <div className="border-b border-border px-6">
                  <div className="flex gap-1 overflow-x-auto">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn('tab-btn whitespace-nowrap', activeTab === tab.id && 'active')}
                      >
                        {tab.icon}
                        <span className="hidden sm:inline">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab content */}
                <div className="p-6 space-y-6">
                  {activeTab === 'details' && (
                    <DetailsTab service={service} />
                  )}
                  {activeTab === 'process' && service.phases && (
                    <ProcessTab phases={service.phases} />
                  )}
                  {activeTab === 'vendor' && (
                    <VendorTab service={service} />
                  )}
                  {activeTab === 'reviews' && (
                    <ReviewsTab service={service} />
                  )}
                </div>
              </div>

              {/* Right panel - Commercial Quote */}
              <div className="w-full lg:w-[380px] border-t lg:border-t-0 lg:border-l border-border bg-card overflow-y-auto scrollbar-thin">
                <div className="p-6 space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">Commercial Quote</h3>
                    <p className="text-sm text-muted-foreground mt-1">Configure your service package and add-ons.</p>
                  </div>

                  {/* Base package */}
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-foreground">Base Package</h4>
                        <p className="text-sm text-muted-foreground">{service.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">Delivery: {service.deliveryDays} days</p>
                      </div>
                      <p className="text-xl font-bold text-foreground">{formatPrice(service.basePrice)}</p>
                    </div>
                  </div>

                  {/* Add-ons */}
                  {service.addOns.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-foreground">Add-ons & Upgrades</h4>
                        <span className="text-xs text-muted-foreground">Optional</span>
                      </div>

                      {service.addOns.map((addOn) => (
                        <AddOnCard
                          key={addOn.id}
                          addOn={addOn}
                          isSelected={selectedAddOns[addOn.id]?.selected || false}
                          quantity={selectedAddOns[addOn.id]?.quantity || addOn.minQuantity || 1}
                          onToggle={() => toggleAddOn(addOn.id, addOn)}
                          onQuantityChange={(delta) => updateQuantity(addOn.id, delta, addOn)}
                          formatPrice={formatPrice}
                        />
                      ))}
                    </div>
                  )}

                  {/* Price breakdown */}
                  <div className="p-4 border border-border rounded-lg space-y-3">
                    <h4 className="font-semibold text-foreground uppercase text-sm tracking-wide">Price Breakdown</h4>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Base Service</span>
                        <span className="text-foreground font-medium">{formatPrice(priceBreakdown.basePrice)}</span>
                      </div>
                      
                      {priceBreakdown.addOns.map((item, idx) => (
                        <div key={idx} className="flex justify-between pl-3 border-l-2 border-border">
                          <span className="text-muted-foreground">{item.name} x{item.quantity}</span>
                          <span className="text-foreground font-medium">{formatPrice(item.price)}</span>
                        </div>
                      ))}
                      
                      <div className="flex justify-between pt-2 border-t border-border">
                        <span className="text-muted-foreground">Taxes & Fees (18%)</span>
                        <span className="text-foreground font-medium">{formatPrice(priceBreakdown.tax)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-foreground">Total Campaign Cost</h4>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Check className="w-4 h-4 text-green-500" />
                          <span className="text-xs text-green-600 font-medium">All Inclusive</span>
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-primary">{formatPrice(priceBreakdown.total)}</p>
                    </div>
                    <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                      <span>Includes 18% GST</span>
                      <span>Includes Production</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <button className="w-full py-3 border-2 border-dashed border-border rounded-lg text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                    <Bookmark className="w-4 h-4" />
                    Add to Budget List
                  </button>

                  <div className="flex gap-3">
                    <Button variant="outline" className="flex-1 font-semibold">
                      <FileText className="w-4 h-4 mr-2" />
                      Custom Quote
                    </Button>
                    <Button className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Add-on card component
interface AddOnCardProps {
  addOn: ServiceAddOn;
  isSelected: boolean;
  quantity: number;
  onToggle: () => void;
  onQuantityChange: (delta: number) => void;
  formatPrice: (price: number) => string;
}

function AddOnCard({ addOn, isSelected, quantity, onToggle, onQuantityChange, formatPrice }: AddOnCardProps) {
  return (
    <div className={cn('addon-card', isSelected && 'selected')}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <button
            onClick={onToggle}
            className={cn(
              'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors mt-0.5',
              isSelected ? 'bg-primary border-primary' : 'border-border'
            )}
          >
            {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
          </button>
          <div>
            <h5 className="font-medium text-foreground">{addOn.name}</h5>
            <p className="text-xs text-muted-foreground mt-0.5">{addOn.description}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-foreground">{formatPrice(addOn.price)}</p>
          {addOn.priceUnit && (
            <p className="text-xs text-muted-foreground">/{addOn.priceUnit}</p>
          )}
        </div>
      </div>

      {isSelected && (addOn.minQuantity || addOn.maxQuantity) && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center gap-3">
            <button onClick={() => onQuantityChange(-1)} className="qty-btn">
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-12 text-center font-medium text-foreground">{quantity}</span>
            <button onClick={() => onQuantityChange(1)} className="qty-btn">
              <Plus className="w-4 h-4" />
            </button>
            {addOn.priceUnit && <span className="text-sm text-muted-foreground capitalize">{addOn.priceUnit}s</span>}
          </div>

          {addOn.minQuantity && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
              <Info className="w-3.5 h-3.5" />
              <span>Note: Minimum {addOn.minQuantity} {addOn.priceUnit} required</span>
            </div>
          )}

          {addOn.volumeDiscounts && (
            <div className="mt-3 p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground mb-2">
                <TrendingUp className="w-3.5 h-3.5" />
                VOLUME DISCOUNTS
              </div>
              <div className="space-y-1.5">
                {addOn.volumeDiscounts.map((discount, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        quantity >= discount.minQuantity && (!discount.maxQuantity || quantity <= discount.maxQuantity)
                          ? 'bg-primary'
                          : 'bg-muted-foreground/30'
                      )} />
                      <span className="text-muted-foreground">{discount.label}</span>
                    </div>
                    <span className={cn(
                      'font-medium',
                      discount.discount === 'Standard' ? 'text-primary' : 'text-green-600'
                    )}>
                      {discount.discount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Tab components
function DetailsTab({ service }: { service: Service }) {
  return (
    <>
      <div className="p-4 border border-border rounded-lg">
        <h4 className="font-semibold text-foreground mb-3">About This Service</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">{service.aboutService}</p>
      </div>

      <div className="p-4 border border-border rounded-lg">
        <h4 className="font-semibold text-foreground mb-4">What&apos;s Included</h4>
        
        <div className="mb-4 pb-4 border-b border-border">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Delivery Time</p>
          <p className="font-semibold text-foreground">{service.deliveryTime}</p>
        </div>

        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-3">Key Features</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {service.features.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-foreground">{feature.text}</span>
            </div>
          ))}
        </div>
      </div>

      {service.seoKeywords && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-primary rounded-full" />
            <h4 className="font-semibold text-foreground">SEO Keywords</h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {service.seoKeywords.map((keyword, idx) => (
              <span key={idx} className="px-3 py-1.5 text-sm border border-border rounded-lg text-foreground">
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function ProcessTab({ phases }: { phases: Service['phases'] }) {
  if (!phases) return null;

  return (
    <div className="p-4 border border-border rounded-lg">
      <h4 className="font-semibold text-foreground mb-4">Execution Roadmap</h4>
      <div className="space-y-3">
        {phases.map((phase) => (
          <div key={phase.phase} className="phase-item">
            <span className="phase-number">{phase.phase}</span>
            <div>
              <h5 className="font-medium text-foreground">{phase.title}</h5>
              <p className="text-sm text-muted-foreground mt-0.5">{phase.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VendorTab({ service }: { service: Service }) {
  return (
    <div className="p-4 border border-border rounded-lg">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Building2 className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h4 className="font-semibold text-foreground">{service.vendor}</h4>
          <div className="flex items-center gap-2 mt-1">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-medium">{service.rating}</span>
            <span className="text-sm text-muted-foreground">({service.reviewCount} reviews)</span>
          </div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground mt-4">
        Verified service provider with expertise in {service.category} services. 
        Dedicated team ensuring quality delivery and customer satisfaction.
      </p>
    </div>
  );
}

function ReviewsTab({ service }: { service: Service }) {
  return (
    <div className="p-4 border border-border rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-foreground">Customer Reviews</h4>
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
          <span className="text-lg font-bold">{service.rating}</span>
          <span className="text-sm text-muted-foreground">({service.reviewCount})</span>
        </div>
      </div>
      <p className="text-sm text-muted-foreground text-center py-8">
        Reviews will be displayed here.
      </p>
    </div>
  );
}
