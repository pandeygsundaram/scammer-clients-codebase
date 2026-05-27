'use client';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Bookmark, ArrowLeftRight, Share2, FileText, MapPin,
  Building2, Star, Check, Minus, Plus, Info, ShoppingCart,
  TrendingUp, Loader2, CheckCircle,
} from 'lucide-react';
import { Service, ServiceAddOn } from '../types/service';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import {
  getSEOProducerServiceDetail,
  addSEOToCart,
  SEOProducerServiceDetail,
  SEOProducerServiceAddOn,
} from '@/lib/api/seoProducerAPI';
import toast from 'react-hot-toast';

interface ServiceDrawerProps {
  service: Service | null;
  isOpen: boolean;
  onClose: () => void;
}

type TabId = 'details' | 'process' | 'vendor' | 'reviews';

const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'details', label: 'Details & Features',  icon: <FileText  className="w-4 h-4" /> },
  { id: 'process', label: 'Process',              icon: <MapPin    className="w-4 h-4" /> },
  { id: 'vendor',  label: 'Vendor',               icon: <Building2 className="w-4 h-4" /> },
  { id: 'reviews', label: 'Reviews',              icon: <Star      className="w-4 h-4" /> },
];

// Map API add-on → frontend ServiceAddOn shape
function mapAPIAddOn(a: SEOProducerServiceAddOn): ServiceAddOn {
  return {
    id:          a.id,
    name:        a.name,
    description: a.description,
    price:       parseFloat(a.price_multiplier) || 0,
    priceUnit:   a.price_stratergy === 'per_unit' ? 'unit' : undefined,
    minQuantity: a.price_stratergy === 'per_unit' ? 1 : undefined,
    maxQuantity: a.price_stratergy === 'per_unit' ? 999 : undefined,
  };
}

export function ServiceDrawer({ service, isOpen, onClose }: ServiceDrawerProps) {
  const [activeTab, setActiveTab]             = useState<TabId>('details');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // API detail
  const [detail, setDetail]       = useState<SEOProducerServiceDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Add-on selection: { [addOnId]: { selected, quantity } }
  const [selectedAddOns, setSelectedAddOns] = useState<
    Record<string, { selected: boolean; quantity: number }>
  >({});

  // Cart state
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedToCart, setAddedToCart]   = useState(false);

  const serviceId = (service as any)?._serviceId || service?.id;

  // Load full detail when drawer opens
  useEffect(() => {
    if (!isOpen || !serviceId) return;
    setActiveTab('details');
    setCurrentImageIndex(0);
    setSelectedAddOns({});
    setAddedToCart(false);
    setDetail(null);

    setLoadingDetail(true);
    getSEOProducerServiceDetail(serviceId)
      .then(setDetail)
      .catch((e) => { console.error(e); toast.error('Failed to load service details'); })
      .finally(() => setLoadingDetail(false));
  }, [isOpen, serviceId]);

  // Build addons list from detail
  const apiAddOns: ServiceAddOn[] = detail?.service_add_on?.map(mapAPIAddOn) || [];
  const apiProcess = detail?.service_process || [];

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

  const toggleAddOn = (addOnId: string, addOn: ServiceAddOn) => {
    setSelectedAddOns((prev) => ({
      ...prev,
      [addOnId]: {
        selected: !prev[addOnId]?.selected,
        quantity: prev[addOnId]?.quantity || addOn.minQuantity || 1,
      },
    }));
  };

  const updateQuantity = (addOnId: string, delta: number, addOn: ServiceAddOn) => {
    setSelectedAddOns((prev) => {
      const current = prev[addOnId]?.quantity || addOn.minQuantity || 1;
      const next    = Math.max(addOn.minQuantity || 1, Math.min(addOn.maxQuantity || 999, current + delta));
      return { ...prev, [addOnId]: { selected: prev[addOnId]?.selected ?? false, quantity: next } };
    });
  };

  const priceBreakdown = useMemo(() => {
    if (!service) return { basePrice: 0, addOns: [], subtotal: 0, tax: 0, total: 0 };

    const basePrice  = service.basePrice;
    const gstRate    = (service as any)?._gst ?? 18;
    const isGST      = (service as any)?._isGST !== false;

    const addOnsList = apiAddOns
      .filter((a) => selectedAddOns[a.id]?.selected)
      .map((a) => ({
        id:       a.id,
        name:     a.name,
        quantity: selectedAddOns[a.id]?.quantity || 1,
        price:    a.price * (selectedAddOns[a.id]?.quantity || 1),
      }));

    const addOnsTotal = addOnsList.reduce((s, i) => s + i.price, 0);
    const subtotal    = basePrice + addOnsTotal;
    const tax         = isGST ? subtotal * (gstRate / 100) : 0;
    const total       = subtotal + tax;

    return { basePrice, addOns: addOnsList, subtotal, tax, total };
  }, [service, selectedAddOns, apiAddOns]);

  const handleAddToCart = async () => {
    if (!serviceId) { toast.error("No service selected"); return; }
    try {
      setAddingToCart(true);
      const cartAddOns = Object.entries(selectedAddOns)
        .filter(([, v]) => v.selected)
        .map(([id, v]) => ({ add_on: id, quantity: v.quantity }));

      await addSEOToCart(serviceId, cartAddOns);
      setAddedToCart(true);
      toast.success(`${service?.title || 'Service'} added to cart!`);
    } catch (e: any) {
      toast.error(e.message || "Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  if (!service) return null;

  const images = detail?.service_image?.map((i) => i.image).filter(Boolean) || [];
  const hasImages = images.length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          {/* Overlay — z-[60] covers TopBar (z-[45]) and all other UI */}
          <motion.div
            className="fixed inset-0 bg-black/50 z-[60]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0 }} onClick={onClose} />

          {/* Drawer — z-[61] sits above overlay and TopBar */}
          <motion.div
            className="fixed inset-y-0 right-0 w-full max-w-5xl bg-background shadow-2xl z-[61] flex flex-col overflow-hidden"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
              <div>
                <h2 className="text-xl font-bold text-foreground">{service.title}</h2>
                {detail && (
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {detail.media?.name} · {detail.platform?.name}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Bookmark className="w-5 h-5 text-muted-foreground" /></button>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Share2 className="w-5 h-5 text-muted-foreground" /></button>
                <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">

              {/* ── Left panel ─────────────────────────────────────────── */}
              <div className="flex-1 overflow-y-auto scrollbar-thin">

                {/* Image gallery */}
                <div className="p-6">
                  {hasImages ? (
                    <>
                      <div className="relative rounded-xl overflow-hidden bg-muted">
                        <Image src={images[currentImageIndex]} alt={service.title}
                          width={800} height={600} className="w-full h-48 sm:h-64 lg:h-80 object-cover" />
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-sm px-3 py-1 rounded-full">
                          {currentImageIndex + 1} / {images.length}
                        </div>
                      </div>
                      {images.length > 1 && (
                        <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                          {images.map((img, idx) => (
                            <button key={idx} onClick={() => setCurrentImageIndex(idx)}
                              className={cn('flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all',
                                currentImageIndex === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100')}>
                              <Image src={img} alt="" width={64} height={64} className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    /* Placeholder when no images */
                    <div className="w-full h-48 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Building2 className="w-8 h-8 text-blue-500" />
                        </div>
                        <p className="text-sm font-semibold text-blue-700">{detail?.media?.name || service.vendor}</p>
                        <p className="text-xs text-blue-500">{detail?.platform?.name || 'SEO Service'}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tabs */}
                <div className="border-b border-border px-6">
                  <div className="flex gap-1 overflow-x-auto">
                    {tabs.map((tab) => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                        className={cn('tab-btn whitespace-nowrap', activeTab === tab.id && 'active')}>
                        {tab.icon}
                        <span className="hidden sm:inline">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab content */}
                <div className="p-6 space-y-6">
                  {loadingDetail && (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  )}

                  {!loadingDetail && activeTab === 'details' && (
                    <DetailsTab service={service} detail={detail} />
                  )}

                  {!loadingDetail && activeTab === 'process' && (
                    apiProcess.length > 0 ? (
                      <div className="p-4 border border-border rounded-lg">
                        <h4 className="font-semibold text-foreground mb-4">Execution Process</h4>
                        <div className="space-y-3">
                          {apiProcess.map((step, idx) => (
                            <div key={step.id} className="flex gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold flex-shrink-0">
                                {idx + 1}
                              </div>
                              <div>
                                <h5 className="font-medium text-foreground">{step.title}</h5>
                                <p className="text-sm text-muted-foreground mt-0.5">{step.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">No process steps defined.</p>
                    )
                  )}

                  {!loadingDetail && activeTab === 'vendor' && (
                    <div className="p-4 border border-border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                          {detail?.media?.image
                            ? <Image src={detail.media.image} alt={detail.media.name} width={64} height={64} className="rounded-full object-cover" />
                            : <Building2 className="w-8 h-8 text-primary" />}
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground">{detail?.media?.name || service.vendor}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="text-sm font-medium">{service.rating}</span>
                            <span className="text-sm text-muted-foreground">({service.reviewCount} reviews)</span>
                          </div>
                          {detail?.media?.tags && (
                            <div className="flex gap-2 mt-2">
                              {Object.entries(detail.media.tags).filter(([, v]) => v).map(([k]) => (
                                <span key={k} className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded capitalize">{k}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-4">
                        {detail?.media?.description || 'Verified service provider delivering quality SEO and public presence services.'}
                      </p>
                    </div>
                  )}

                  {!loadingDetail && activeTab === 'reviews' && (
                    <div className="p-4 border border-border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-foreground">Customer Reviews</h4>
                        <div className="flex items-center gap-2">
                          <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                          <span className="text-lg font-bold">{service.rating}</span>
                          <span className="text-sm text-muted-foreground">({service.reviewCount})</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground text-center py-8">Reviews coming soon.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* ── Right panel — Commercial Quote ────────────────────── */}
              <div className="w-full lg:w-[380px] border-t lg:border-t-0 lg:border-l border-border bg-card overflow-y-auto scrollbar-thin">
                <div className="p-6 space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">Commercial Quote</h3>
                    <p className="text-sm text-muted-foreground mt-1">Configure your package and optional add-ons.</p>
                  </div>

                  {/* Base package */}
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-foreground">Base Package</h4>
                        <p className="text-sm text-muted-foreground">{detail?.base_package_name || service.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Delivery: {detail?.base_package_delivery || `${service.deliveryDays} days`}
                        </p>
                      </div>
                      <p className="text-xl font-bold text-foreground">{formatPrice(service.basePrice)}</p>
                    </div>
                  </div>

                  {/* Add-ons from real API */}
                  {apiAddOns.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-foreground">Add-ons & Upgrades</h4>
                        <span className="text-xs text-muted-foreground">Optional</span>
                      </div>
                      {apiAddOns.map((addOn) => (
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
                          <span className="text-muted-foreground">{item.name} ×{item.quantity}</span>
                          <span className="text-foreground font-medium">{formatPrice(item.price)}</span>
                        </div>
                      ))}
                      {(service as any)?._isGST && (
                        <div className="flex justify-between pt-2 border-t border-border">
                          <span className="text-muted-foreground">GST ({(service as any)?._gst ?? 18}%)</span>
                          <span className="text-foreground font-medium">{formatPrice(priceBreakdown.tax)}</span>
                        </div>
                      )}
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
                      {(service as any)?._isGST && <span>Includes {(service as any)?._gst ?? 18}% GST</span>}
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
                    <Button
                      onClick={handleAddToCart}
                      disabled={addingToCart || addedToCart}
                      className={cn(
                        "flex-1 font-semibold transition-colors",
                        addedToCart
                          ? "bg-green-600 hover:bg-green-700 text-white"
                          : "bg-primary hover:bg-primary/90 text-primary-foreground"
                      )}
                    >
                      {addingToCart
                        ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Adding…</>
                        : addedToCart
                        ? <><CheckCircle className="w-4 h-4 mr-2" /> Added</>
                        : <><ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart</>}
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

// ─── Add-on card ──────────────────────────────────────────────────────────────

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
          <button onClick={onToggle}
            className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors mt-0.5',
              isSelected ? 'bg-primary border-primary' : 'border-border')}>
            {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
          </button>
          <div>
            <h5 className="font-medium text-foreground">{addOn.name}</h5>
            <p className="text-xs text-muted-foreground mt-0.5">{addOn.description}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-foreground">{formatPrice(addOn.price)}</p>
          {addOn.priceUnit && <p className="text-xs text-muted-foreground">/{addOn.priceUnit}</p>}
        </div>
      </div>

      {isSelected && addOn.maxQuantity && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center gap-3">
            <button onClick={() => onQuantityChange(-1)} className="qty-btn"><Minus className="w-4 h-4" /></button>
            <span className="w-12 text-center font-medium text-foreground">{quantity}</span>
            <button onClick={() => onQuantityChange(1)} className="qty-btn"><Plus className="w-4 h-4" /></button>
            {addOn.priceUnit && (
              <span className="text-sm text-muted-foreground capitalize">{addOn.priceUnit}s</span>
            )}
          </div>
          {addOn.minQuantity && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
              <Info className="w-3.5 h-3.5" />
              <span>Minimum {addOn.minQuantity} {addOn.priceUnit} required</span>
            </div>
          )}
          {addOn.volumeDiscounts && (
            <div className="mt-3 p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground mb-2">
                <TrendingUp className="w-3.5 h-3.5" /> VOLUME DISCOUNTS
              </div>
              <div className="space-y-1.5">
                {addOn.volumeDiscounts.map((d, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-2 h-2 rounded-full',
                        quantity >= d.minQuantity && (!d.maxQuantity || quantity <= d.maxQuantity)
                          ? 'bg-primary' : 'bg-muted-foreground/30')} />
                      <span className="text-muted-foreground">{d.label}</span>
                    </div>
                    <span className={cn('font-medium',
                      d.discount === 'Standard' ? 'text-primary' : 'text-green-600')}>
                      {d.discount}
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

// ─── Details tab ──────────────────────────────────────────────────────────────

function DetailsTab({ service, detail }: { service: Service; detail: SEOProducerServiceDetail | null }) {
  const features = detail?.features || service.features.map((f) => f.text) || [];
  const description = detail?.description || service.aboutService;

  return (
    <>
      <div className="p-4 border border-border rounded-lg">
        <h4 className="font-semibold text-foreground mb-3">About This Service</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>

      {detail && (
        <div className="p-4 border border-border rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Category</p>
              <p className="font-semibold text-foreground">{detail.category?.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Platform</p>
              <p className="font-semibold text-foreground">{detail.platform?.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Delivery</p>
              <p className="font-semibold text-foreground">{detail.base_package_delivery || `${detail.delivery_time} days`}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">GST</p>
              <p className="font-semibold text-foreground">{detail.is_gst_included ? `${detail.gst}%` : 'Not applicable'}</p>
            </div>
          </div>
        </div>
      )}

      {features.length > 0 && (
        <div className="p-4 border border-border rounded-lg">
          <h4 className="font-semibold text-foreground mb-4">What&apos;s Included</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {features.map((f, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-foreground">{f}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}