import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Bookmark, ArrowLeftRight, Share2,
  ChevronLeft, ChevronRight, AlertCircle,
  Star, Clock, Zap, Check, Plus, Download,
  ShoppingCart, MapPin, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import { TShirtConfiguration } from './TShirtConfiguration';
import { useCart } from '@/contexts/CartContext';
import {
  printMasterProducerAPI,
  type PMDetailRecord,
  type PMCartPriceRule,
} from '@/lib/api/printMasterProducer';
import toast from 'react-hot-toast';

interface ProductDetailDrawerProps {
  product: (Product & { _detail?: PMDetailRecord }) | null;
  isOpen: boolean;
  onClose: () => void;
  isLoadingDetail?: boolean;
}

type TabType = 'specs' | 'product' | 'vendor' | 'reviews';

export function ProductDetailDrawer({
  product, isOpen, onClose, isLoadingDetail = false,
}: ProductDetailDrawerProps) {
  const { refreshCart } = useCart();

  const [activeTab,         setActiveTab]         = useState<TabType>('specs');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedFormatId,  setSelectedFormatId]  = useState<string | null>(null);
  const [selectedDimId,     setSelectedDimId]     = useState<string | null>(null);
  const [selectedMaterial,  setSelectedMaterial]  = useState<string>('');
  const [selectedAddon,     setSelectedAddon]     = useState<string>('');
  const [selectedDelivery,  setSelectedDelivery]  = useState<string>('');
  const [rushDelivery,      setRushDelivery]       = useState(false);
  const [quantity,          setQuantity]           = useState(100);
  const [isAddingToCart,   setIsAddingToCart]      = useState(false);

  const tabs: { id: TabType; label: string }[] = [
    { id: 'specs', label: 'Specs' }, { id: 'product', label: 'Product' },
    { id: 'vendor', label: 'Vendor' }, { id: 'reviews', label: 'Reviews' },
  ];

  const quantityPresets = [100, 500, 1000, 2500];

  if (!product) return null;

  const detail     = (product as any)._detail as PMDetailRecord | undefined;
  const type       = detail?.type ?? null;
  const formats    = detail?.ad_format    ?? [];
  const addons     = detail?.price_rule?.addon     ?? [];
  const deliveries = detail?.price_rule?.delivery  ?? [];
  const dimensions = detail?.ad_dimension ?? [];

  const activeFormat = formats.find(f => f.id === selectedFormatId) ?? formats[0];
  const materials    = activeFormat?.material ?? detail?.price_rule?.material ?? [];

  // ── Build price_rule array for cart ────────────────────────────────────────
  const buildPriceRules = (): PMCartPriceRule[] => {
    const rules: PMCartPriceRule[] = [];
    if (selectedMaterial) rules.push({ rule_id: selectedMaterial, action: 'add' });
    if (selectedAddon)    rules.push({ rule_id: selectedAddon,    action: 'add' });
    if (selectedDelivery) rules.push({ rule_id: selectedDelivery, action: 'add' });
    // If nothing selected, add first of each category as default
    if (!selectedMaterial && materials[0])    rules.push({ rule_id: materials[0].id,    action: 'add' });
    if (!selectedAddon    && addons[0])       rules.push({ rule_id: addons[0].id,       action: 'add' });
    if (!selectedDelivery && deliveries[0])   rules.push({ rule_id: deliveries[0].id,   action: 'add' });
    return rules;
  };

  // ── Add to cart ────────────────────────────────────────────────────────────
  const handleAddToCart = async () => {
    if (!detail) { toast.error('Product details not loaded yet'); return; }
    setIsAddingToCart(true);
    try {
      let cartItemId: string;

      // Step 1 — create cart item (payload differs by type)
      if (type === 'flex' || type === 'standee') {
        // flex & standee use bill_board key
        const res = await printMasterProducerAPI.addToCart({
          item_type: 'printmaster',
          bill_board: product.id,
        });
        cartItemId = res.cart_item_id;
      } else {
        // poster / merch / id-card use media_asset
        const res = await printMasterProducerAPI.addToCart({
          item_type:            'printmaster',
          media_asset:          product.id,
          printmaster_adformat: activeFormat?.id,
          price_rule:           buildPriceRules(),
          quantity,
        });
        cartItemId = res.cart_item_id;
      }

      // Step 2 — PATCH with full configuration (for flex/standee)
      if (cartItemId && (type === 'flex' || type === 'standee')) {
        const formatId = selectedFormatId ?? activeFormat?.id;
        const patch: any = { quantity };

        if (type === 'standee') {
          if (formatId)        patch.printmaster_adformat   = formatId;
          if (selectedDimId)   patch.printmaster_ad_dimension = selectedDimId;
        } else {
          // flex — supports multiple formats
          if (formats.length > 0) {
            patch.printmaster_adformats = formats
              .filter(f => !selectedFormatId || f.id === selectedFormatId)
              .map(f => ({ ad_id: f.id, action: 'add' }));
          }
        }

        patch.price_rule = buildPriceRules();
        await printMasterProducerAPI.patchCartItem(cartItemId, patch);
      }

      await refreshCart();
      toast.success(`${product.name} added to cart!`);
      onClose();
    } catch (err: any) {
      console.error('Add to cart error:', err);
      toast.error(err.message ?? 'Failed to add to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  // ── Price calculation ──────────────────────────────────────────────────────
  const baseCost = parseFloat(activeFormat?.base_cost ?? '0');
  const matMultiplier = selectedMaterial
    ? parseFloat(materials.find(m => m.id === selectedMaterial)?.price_multiplier ?? '1')
    : parseFloat(materials[0]?.price_multiplier ?? '1');
  const addonCost = selectedAddon
    ? parseFloat(addons.find(a => a.id === selectedAddon)?.price_multiplier ?? '0')
    : 0;
  const subtotal = (baseCost * matMultiplier + addonCost) * quantity;
  const gst      = subtotal * ((detail?.tax ?? 18) / 100);
  const total    = subtotal + gst;

  const priceBreakdown = [
    { label: 'Base Material',         price: baseCost * matMultiplier * quantity },
    { label: 'Add-on / Finishing',    price: addonCost * quantity                },
    { label: `GST (${detail?.tax ?? 18}%)`, price: gst                          },
  ];

  const quantityDiscounts = detail?.discount.map(d => ({
    range:    `${d.quantity}+ units`,
    discount: `${d.price_multiplier}% OFF`,
  })) ?? [];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} />

          <motion.div
            className="fixed right-0 top-0 bottom-0 w-full max-w-4xl bg-card z-50 shadow-2xl flex flex-col"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-border bg-card">
              <div className="flex-1 min-w-0">
                <h2 className="text-lg lg:text-xl font-bold text-foreground truncate">
                  {product.name}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {product.category} · {activeFormat?.name ?? '—'}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Bookmark className="w-5 h-5 text-muted-foreground" /></button>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Share2   className="w-5 h-5 text-muted-foreground" /></button>
                <div className="w-px h-6 bg-border mx-1" />
                <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors"><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
            </div>

            {/* Loading overlay for detail fetch */}
            {isLoadingDetail && (
              <div className="absolute inset-0 z-10 bg-card/60 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-muted-foreground">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm font-medium">Loading details…</p>
                </div>
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-4 lg:p-6">

                {/* Left — Images + Tabs */}
                <div className="space-y-4">
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-muted">
                    {product.images.length > 0 ? (
                      <img src={product.images[currentImageIndex]} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                          <div className="text-4xl mb-2">
                            {product.category === 'POSTER' ? '🖼️' : product.category === 'FLEX' ? '🎌' : product.category === 'STANDEE' ? '🪧' : product.category === 'MERCHANDISE' ? '👕' : '🪪'}
                          </div>
                          <p className="text-sm font-medium">{product.category}</p>
                        </div>
                      </div>
                    )}
                    {product.images.length > 1 && (
                      <>
                        <button onClick={() => setCurrentImageIndex(p => (p - 1 + product.images.length) % product.images.length)}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 rounded-full flex items-center justify-center shadow-md hover:bg-card">
                          <ChevronLeft className="w-5 h-5 text-foreground" />
                        </button>
                        <button onClick={() => setCurrentImageIndex(p => (p + 1) % product.images.length)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 rounded-full flex items-center justify-center shadow-md hover:bg-card">
                          <ChevronRight className="w-5 h-5 text-foreground" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Tabs */}
                  <div className="border-b border-border">
                    <div className="flex gap-1">
                      {tabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                          className={cn('px-4 py-3 text-sm font-medium transition-colors relative',
                            activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}>
                          {tab.label}
                          {activeTab === tab.id && (
                            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="py-4">
                    {activeTab === 'specs' && (
                      <div className="space-y-4">
                        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                          <div>
                            <div className="text-sm font-semibold text-amber-700">MINIMUM ORDER QUANTITY</div>
                            <div className="text-sm text-foreground">
                              Minimum order of <strong>{product.minQuantity} units</strong> required.
                            </div>
                          </div>
                        </div>

                        {/* Format specs */}
                        {formats.length > 0 && (
                          <div>
                            <h4 className="text-base font-semibold text-foreground mb-3">Formats</h4>
                            <div className="space-y-2">
                              {formats.map(fmt => (
                                <div key={fmt.id} className="p-3 bg-muted/30 rounded-xl">
                                  <p className="font-medium text-sm text-foreground">{fmt.name}</p>
                                  {fmt.width && fmt.height && (
                                    <p className="text-xs text-muted-foreground">{fmt.width} × {fmt.height} ft · {fmt.area} Sq.Ft</p>
                                  )}
                                  {fmt.base_cost && (
                                    <p className="text-xs text-primary font-medium mt-1">Base: ₹{fmt.base_cost}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Dimensions */}
                        {dimensions.length > 0 && (
                          <div>
                            <h4 className="text-base font-semibold text-foreground mb-3">Available Dimensions</h4>
                            <div className="grid grid-cols-2 gap-2">
                              {dimensions.map(dim => (
                                <div key={dim.id} className="p-3 bg-muted/30 rounded-xl">
                                  <p className="font-medium text-sm text-foreground">{dim.name}</p>
                                  <p className="text-xs text-muted-foreground">{dim.width} × {dim.height} ft · {dim.area} Sq.Ft</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'product' && (
                      <div className="space-y-4">
                        <div className="p-5 bg-muted/50 rounded-xl">
                          <h4 className="text-base font-semibold text-foreground mb-3">Product Overview</h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {product.productOverview || 'No description available.'}
                          </p>
                          {product.keyFeatures && product.keyFeatures.length > 0 && (
                            <div className="mt-5">
                              <div className="text-xs font-semibold text-foreground uppercase tracking-wide mb-3">KEY FEATURES</div>
                              <div className="grid grid-cols-2 gap-3">
                                {product.keyFeatures.map((f, i) => (
                                  <div key={i} className="flex items-start gap-2">
                                    <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                    <span className="text-sm text-foreground">{f}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {activeTab === 'vendor' && (
                      <div className="space-y-4">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center">
                            <span className="text-2xl font-bold text-muted-foreground">
                              {product.vendor.name.charAt(0)}
                            </span>
                          </div>
                          <div className="flex-1">
                            <h4 className="text-base font-semibold text-foreground">{product.vendor.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-semibold">{product.vendor.rating}</span>
                            </div>
                            {product.vendor.responseTime && (
                              <div className="flex items-center gap-1.5 mt-2 text-muted-foreground">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm">{product.vendor.responseTime}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        {(product.vendor.onTimeDelivery || product.vendor.ordersCompleted) && (
                          <div className="grid grid-cols-2 gap-3">
                            {product.vendor.onTimeDelivery && (
                              <div className="p-4 bg-muted/50 rounded-xl text-center">
                                <div className="text-2xl font-bold text-foreground">{product.vendor.onTimeDelivery}%</div>
                                <div className="text-xs text-muted-foreground uppercase tracking-wide mt-1">ON-TIME DELIVERY</div>
                              </div>
                            )}
                            {product.vendor.ordersCompleted && (
                              <div className="p-4 bg-muted/50 rounded-xl text-center">
                                <div className="text-2xl font-bold text-foreground">{product.vendor.ordersCompleted}+</div>
                                <div className="text-xs text-muted-foreground uppercase tracking-wide mt-1">ORDERS COMPLETED</div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'reviews' && (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                          <MapPin className="w-8 h-8 text-muted-foreground/50" />
                        </div>
                        <p className="text-muted-foreground">User reviews coming soon.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right — Configuration */}
                <div className="space-y-5">
                  {product.category === 'MERCHANDISE' && detail ? (
                    <TShirtConfiguration
                      product={product} quantity={quantity} setQuantity={setQuantity}
                      rushDelivery={rushDelivery} setRushDelivery={setRushDelivery}
                    />
                  ) : (
                    <>
                      {/* Quote header */}
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-foreground">Commercial Quote</h3>
                          <p className="text-sm text-muted-foreground">Configure your order</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          <span className="text-sm font-medium text-green-600">LIVE</span>
                        </div>
                      </div>

                      {/* Format selector */}
                      {formats.length > 0 && (
                        <div>
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">
                            {type === 'flex' ? 'FLEX SIZE' : type === 'standee' ? 'STANDEE VARIANT' : 'POSTER FORMAT'}
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            {formats.map(fmt => (
                              <button key={fmt.id}
                                onClick={() => setSelectedFormatId(fmt.id)}
                                className={cn(
                                  'p-3 rounded-xl border text-left transition-all',
                                  (selectedFormatId === fmt.id || (!selectedFormatId && formats[0]?.id === fmt.id))
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:border-muted-foreground'
                                )}>
                                <div className="text-sm font-semibold text-foreground">{fmt.name}</div>
                                {fmt.width && fmt.height && (
                                  <div className="text-xs text-muted-foreground">{fmt.width}×{fmt.height} ft · {fmt.area} Sq.Ft</div>
                                )}
                                {fmt.base_cost && (
                                  <div className="text-xs text-primary font-medium">₹{fmt.base_cost} base</div>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Dimension selector (standee) */}
                      {dimensions.length > 0 && (
                        <div>
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">DIMENSION</span>
                          <div className="grid grid-cols-2 gap-2">
                            {dimensions.map(dim => (
                              <button key={dim.id}
                                onClick={() => setSelectedDimId(dim.id)}
                                className={cn(
                                  'p-3 rounded-xl border text-left transition-all',
                                  (selectedDimId === dim.id || (!selectedDimId && dimensions[0]?.id === dim.id))
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:border-muted-foreground'
                                )}>
                                <div className="text-sm font-semibold text-foreground">{dim.name}</div>
                                <div className="text-xs text-muted-foreground">{dim.width}×{dim.height} ft · {dim.area} Sq.Ft</div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Material */}
                      {materials.length > 0 && (
                        <div>
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">MATERIAL</span>
                          <select value={selectedMaterial} onChange={e => setSelectedMaterial(e.target.value)}
                            className="w-full h-11 px-3 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="">Select material</option>
                            {materials.map(m => (
                              <option key={m.id} value={m.id}>{m.name} (+₹{m.price_multiplier})</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Add-on */}
                      {addons.length > 0 && (
                        <div>
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">ADD ON / FINISH</span>
                          <select value={selectedAddon} onChange={e => setSelectedAddon(e.target.value)}
                            className="w-full h-11 px-3 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="">No add-on</option>
                            {addons.map(a => (
                              <option key={a.id} value={a.id}>{a.name ?? 'Add-on'} (+₹{a.price_multiplier})</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Delivery */}
                      {deliveries.length > 0 && (
                        <div>
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">DELIVERY</span>
                          <select value={selectedDelivery} onChange={e => setSelectedDelivery(e.target.value)}
                            className="w-full h-11 px-3 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="">Select delivery</option>
                            {deliveries.map(d => (
                              <option key={d.id} value={d.id}>{d.name ?? 'Delivery'} (+₹{d.price_multiplier})</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Rush delivery */}
                      <button onClick={() => setRushDelivery(p => !p)}
                        className={cn(
                          'w-full flex items-center justify-between p-4 rounded-xl border transition-all',
                          rushDelivery ? 'border-amber-400 bg-amber-50' : 'border-amber-200 bg-amber-50/50'
                        )}>
                        <div className="flex items-center gap-3">
                          <div className={cn('w-5 h-5 rounded border-2 flex items-center justify-center',
                            rushDelivery ? 'border-amber-500 bg-amber-500' : 'border-amber-300')}>
                            {rushDelivery && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span className="text-sm font-semibold text-amber-700">Rush Delivery (24 hrs)</span>
                        </div>
                        <span className="text-sm font-semibold text-amber-700">+25%</span>
                      </button>

                      {/* Quantity discounts */}
                      {quantityDiscounts.length > 0 && (
                        <div className="border border-border rounded-xl overflow-hidden">
                          <div className="flex items-center gap-2 p-4 border-b border-border">
                            <Zap className="w-5 h-5 text-yellow-500" />
                            <span className="text-base font-semibold text-foreground">Quantity Discounts</span>
                          </div>
                          <div className="divide-y divide-border">
                            {quantityDiscounts.map((d, i) => (
                              <div key={i} className={cn('flex items-center justify-between px-4 py-3', i === 0 ? 'bg-green-50' : '')}>
                                <span className={cn('text-sm', i === 0 ? 'text-green-600 font-medium' : 'text-muted-foreground')}>{d.range}</span>
                                <span className={cn('text-sm font-semibold', i === 0 ? 'text-green-600' : 'text-foreground')}>{d.discount}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quantity input */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold text-foreground">Order Quantity</span>
                          <span className="text-sm font-medium text-amber-600">Min: {product.minQuantity} pcs</span>
                        </div>
                        <input type="number" value={quantity}
                          onChange={e => setQuantity(Math.max(product.minQuantity, Number(e.target.value)))}
                          min={product.minQuantity}
                          className="w-full h-12 px-4 bg-card border border-border rounded-xl text-lg font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary mb-3"
                        />
                        <div className="flex gap-2">
                          {quantityPresets.map(p => (
                            <button key={p} onClick={() => setQuantity(p)}
                              className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                                quantity === p ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-foreground hover:bg-muted')}>
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Price breakdown */}
                      {detail && (
                        <div className="border border-border rounded-xl overflow-hidden">
                          <div className="p-4 border-b border-border">
                            <span className="text-base font-semibold text-foreground">Price Breakdown</span>
                          </div>
                          <div className="p-4 space-y-3">
                            {priceBreakdown.map((item, i) => (
                              <div key={i} className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">{item.label}</span>
                                <span className="font-medium text-foreground">₹{Math.round(item.price).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Total */}
                      {detail && (
                        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                          <div>
                            <div className="text-sm text-muted-foreground">Total Amount</div>
                            <span className="inline-block mt-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                              Incl. {detail.tax}% GST
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-foreground">₹{Math.round(total).toLocaleString()}</div>
                            <div className="text-sm text-muted-foreground">₹{(total / quantity).toFixed(2)} / piece</div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* Action buttons */}
                  <div className="space-y-3 pt-2">
                    <button className="w-full py-3 border-2 border-dashed border-border rounded-xl text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                      <Bookmark className="w-4 h-4" /> Add to Budget List
                    </button>
                    <div className="grid grid-cols-2 gap-3">
                      <button className="py-3 border border-primary text-primary rounded-xl text-sm font-semibold hover:bg-primary/5 transition-colors flex items-center justify-center gap-2">
                        <Plus className="w-4 h-4" /> Add to Campaign
                      </button>
                      <button className="py-3 border border-border text-foreground rounded-xl text-sm font-semibold hover:bg-muted transition-colors flex items-center justify-center gap-2">
                        <Download className="w-4 h-4" /> Custom Quote
                      </button>
                    </div>
                    <motion.button
                      onClick={handleAddToCart}
                      disabled={isAddingToCart || isLoadingDetail}
                      className="w-full py-4 bg-primary text-primary-foreground rounded-xl text-base font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                      whileHover={{ scale: isAddingToCart ? 1 : 1.01 }}
                      whileTap={{ scale: isAddingToCart ? 1 : 0.99 }}
                    >
                      {isAddingToCart
                        ? <><Loader2 className="w-5 h-5 animate-spin" /> Adding to Cart…</>
                        : <><ShoppingCart className="w-5 h-5" /> Add to Cart</>}
                    </motion.button>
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