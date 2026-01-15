import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Bookmark,
  ArrowLeftRight,
  Share2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Star,
  Clock,
  Zap,
  Check,
  Plus,
  Download,
  ShoppingCart,
  MapPin,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';
import { TShirtConfiguration } from './TShirtConfiguration';
import Image from 'next/image';

interface ProductDetailDrawerProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'specs' | 'product' | 'vendor' | 'reviews';

export function ProductDetailDrawer({ product, isOpen, onClose }: ProductDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('specs');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<string>('170 GSM Art Paper (₹6/sqft)');
  const [selectedAddOn, setSelectedAddOn] = useState<string>('No Lamination (+₹0)');
  const [rushDelivery, setRushDelivery] = useState(false);
  const [quantity, setQuantity] = useState(100);

  const tabs: { id: TabType; label: string }[] = [
    { id: 'specs', label: 'Specs' },
    { id: 'product', label: 'Product' },
    { id: 'vendor', label: 'Vendor' },
    { id: 'reviews', label: 'Reviews' },
  ];

  const quantityPresets = [100, 500, 1000, 2500];

  const quantityDiscounts = product?.quantityDiscounts || [
    { range: '1-249 units', discount: 'Base Rate' },
    { range: '250-499 units', discount: '5% OFF' },
    { range: '500-999 units', discount: '11% OFF' },
    { range: '1,000-2,499 units', discount: '22% OFF' },
    { range: '2,500+ units', discount: '33% OFF' },
  ];

  const priceBreakdown = [
    { label: 'Base Material', price: 2500 },
    { label: 'Production Cost', price: 2500 },
    { label: 'Finishing / Technique', price: 0 },
    { label: 'GST (5%)', price: 250 },
  ];

  const totalAmount = priceBreakdown.reduce((sum, item) => sum + item.price, 0);
  const perPiece = totalAmount / quantity;

  if (!product) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            className="fixed right-0 top-0 bottom-0 w-full max-w-4xl bg-card z-50 shadow-2xl flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-border bg-card">
              <div className="flex-1 min-w-0">
                <h2 className="text-lg lg:text-xl font-bold text-foreground truncate">
                  {product.name}
                </h2>
                <p className="text-sm text-muted-foreground">
                  - {product.sizeOptions?.[0]?.label || '1-Sheet (20x30")'}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <Bookmark className="w-5 h-5 text-muted-foreground" />
                </button>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <ArrowLeftRight className="w-5 h-5 text-muted-foreground" />
                </button>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <Share2 className="w-5 h-5 text-muted-foreground" />
                </button>
                <div className="w-px h-6 bg-border mx-1" />
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-4 lg:p-6">
                {/* Left Column - Images & Tabs */}
                <div className="space-y-4">
                  {/* Main Image */}
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-muted">
                    <Image
                      src={product.images[currentImageIndex]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    
                    {product.images.length > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentImageIndex(prev => (prev - 1 + product.images.length) % product.images.length)}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 rounded-full flex items-center justify-center shadow-md hover:bg-card transition-colors"
                        >
                          <ChevronLeft className="w-5 h-5 text-foreground" />
                        </button>
                        <button
                          onClick={() => setCurrentImageIndex(prev => (prev + 1) % product.images.length)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 rounded-full flex items-center justify-center shadow-md hover:bg-card transition-colors"
                        >
                          <ChevronRight className="w-5 h-5 text-foreground" />
                        </button>
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-foreground/70 rounded-full text-primary-foreground text-sm font-medium">
                          {currentImageIndex + 1} / {product.images.length}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Thumbnails */}
                  <div className="flex gap-2">
                    {product.images.slice(0, 4).map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={cn(
                          "w-16 h-16 lg:w-20 lg:h-20 rounded-lg overflow-hidden border-2 transition-colors",
                          index === currentImageIndex ? "border-primary" : "border-transparent"
                        )}
                      >
                        <Image src={image} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>

                  {/* Tabs */}
                  <div className="border-b border-border">
                    <div className="flex gap-1">
                      {tabs.map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={cn(
                            "px-4 py-3 text-sm font-medium transition-colors relative",
                            activeTab === tab.id
                              ? "text-primary"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {tab.label}
                          {activeTab === tab.id && (
                            <motion.div
                              layoutId="activeTab"
                              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tab Content */}
                  <div className="py-4">
                    {activeTab === 'specs' && (
                      <div className="space-y-4">
                        {/* Min Order Alert */}
                        <div className="flex items-start gap-3 p-4 bg-badge-orange/30 border border-warning/30 rounded-xl">
                          <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                          <div>
                            <div className="text-sm font-semibold text-warning">MINIMUM ORDER QUANTITY</div>
                            <div className="text-sm text-foreground">
                              This product requires a minimum order of <strong>{product.minQuantity} units</strong> per purchase.
                            </div>
                          </div>
                        </div>

                        {/* Specifications */}
                        <div>
                          <h4 className="text-base font-semibold text-foreground mb-4">Specifications</h4>
                          <div className="p-4 bg-muted/30 rounded-xl">
                            <div className="grid grid-cols-3 gap-4 mb-4">
                              <div>
                                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">PRINT FORMAT</div>
                                <div className="text-sm font-medium text-foreground">{product.specifications.printFormat}</div>
                              </div>
                              <div>
                                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">DIMENSIONS</div>
                                <div className="text-sm font-medium text-foreground">{product.specifications.dimensions}</div>
                              </div>
                              <div>
                                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">MEDIA TYPE</div>
                                <div className="text-sm font-medium text-foreground">{product.specifications.mediaType}</div>
                              </div>
                            </div>
                            {product.category === 'MERCHANDISE' && (
                              <>
                                <div className="grid grid-cols-3 gap-4 mb-4">
                                  <div>
                                    <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">FINISH / LAMINATION</div>
                                    <div className="text-sm font-medium text-foreground">{product.specifications.finishLamination || 'Screen Print'}</div>
                                  </div>
                                  <div>
                                    <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">PRINTING TECHNOLOGY</div>
                                    <div className="text-sm font-medium text-foreground">{product.specifications.printing || 'Screen Print'}</div>
                                  </div>
                                  <div>
                                    <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">PRODUCTION TIME</div>
                                    <div className="text-sm font-medium text-foreground">{product.specifications.productionTime || '7 days'}</div>
                                  </div>
                                </div>
                                <div>
                                  <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">BASE COLOR</div>
                                  <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded-full bg-white border border-border" />
                                    <span className="text-sm font-medium text-foreground">White</span>
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'product' && (
                      <div className="space-y-6">
                        <div className="p-5 bg-muted/50 rounded-xl">
                          <h4 className="text-base font-semibold text-foreground mb-3">Product Overview</h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {product.productOverview || "High-quality film posters printed on premium art paper with eco-solvent inks. Perfect for theatre lobbies and outdoor pasting."}
                          </p>
                          
                          <div className="mt-5">
                            <div className="text-xs font-semibold text-foreground uppercase tracking-wide mb-3">KEY FEATURES</div>
                            <div className="grid grid-cols-2 gap-3">
                              {(product.keyFeatures || [
                                'Standard Theatre Sizes Available',
                                'Water-resistant lamination available',
                                'Vibrant CMYK printing',
                                'Minimum wastage guarantee'
                              ]).map((feature, index) => (
                                <div key={index} className="flex items-start gap-2">
                                  <Check className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                                  <span className="text-sm text-foreground">{feature}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'vendor' && (
                      <div className="space-y-4">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-xl bg-muted flex items-center justify-center overflow-hidden">
                            <Image src={product.images[0]} alt="Vendor" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-base font-semibold text-foreground">{product.vendor.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Star className="w-4 h-4 fill-star text-star" />
                              <span className="text-sm font-semibold text-star">{product.vendor.rating}</span>
                              <span className="text-sm text-muted-foreground">• {product.vendor.reviews || 234} reviews</span>
                              <span className="text-sm text-muted-foreground">• Mumbai</span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-2 text-muted-foreground">
                              <Clock className="w-4 h-4" />
                              <span className="text-sm">&lt; 30 mins</span>
                            </div>
                            <button className="text-sm font-medium text-primary hover:text-primary/80 mt-2">
                              View Full Profile
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mt-6">
                          <div className="p-4 bg-muted/50 rounded-xl text-center">
                            <div className="text-2xl font-bold text-foreground">{product.vendor.onTimeDelivery || 98}%</div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wide mt-1">ON-TIME DELIVERY</div>
                          </div>
                          <div className="p-4 bg-muted/50 rounded-xl text-center">
                            <div className="text-2xl font-bold text-foreground">{product.vendor.ordersCompleted || '450'}+</div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wide mt-1">ORDERS COMPLETED</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'reviews' && (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                          <MapPin className="w-8 h-8 text-muted-foreground/50" />
                        </div>
                        <p className="text-muted-foreground">User Reviews are coming soon.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column - Configuration */}
                <div className="space-y-5">
                  {/* Conditional Configuration based on product category */}
                  {product.category === 'MERCHANDISE' ? (
                    <TShirtConfiguration
                      product={product}
                      quantity={quantity}
                      setQuantity={setQuantity}
                      rushDelivery={rushDelivery}
                      setRushDelivery={setRushDelivery}
                    />
                  ) : (
                    <>
                      {/* Commercial Quote Header */}
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-foreground">Commercial Quote</h3>
                          <p className="text-sm text-muted-foreground">Customize your service configuration</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-live" />
                          <span className="text-sm font-medium text-live">LIVE</span>
                        </div>
                      </div>

                      {/* Size Options */}
                      {product.sizeOptions && (
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">POSTER SIZE</span>
                            <button className="text-sm font-medium text-primary">↗ GUIDE</button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {product.sizeOptions.map((size) => (
                              <button
                                key={size.id}
                                onClick={() => setSelectedSize(size.id)}
                                className={cn(
                                  "p-3 rounded-xl border text-left transition-all",
                                  selectedSize === size.id || size.selected
                                    ? "border-primary bg-sidebar-accent"
                                    : "border-border hover:border-muted-foreground"
                                )}
                              >
                                <div className="text-sm font-semibold text-foreground">{size.label}</div>
                                <div className="text-xs text-muted-foreground">{size.dimensions}</div>
                                {size.sqft && (
                                  <span className="inline-block mt-2 px-2 py-0.5 bg-muted text-xs font-medium text-muted-foreground rounded">
                                    {size.sqft}
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Material */}
                      <div>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">MATERIAL / FABRIC</span>
                        <select
                          value={selectedMaterial}
                          onChange={(e) => setSelectedMaterial(e.target.value)}
                          className="w-full h-11 px-3 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option>170 GSM Art Paper (₹6/sqft)</option>
                          <option>200 GSM Art Paper (₹8/sqft)</option>
                          <option>250 GSM Card Stock (₹10/sqft)</option>
                        </select>
                      </div>

                  {/* Add On */}
                  <div>
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">ADD ON</span>
                    <select
                      value={selectedAddOn}
                      onChange={(e) => setSelectedAddOn(e.target.value)}
                      className="w-full h-11 px-3 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option>No Lamination (+₹0)</option>
                      <option>Matte Lamination (+₹5)</option>
                      <option>Glossy Lamination (+₹8)</option>
                    </select>
                  </div>

                  {/* Rush Delivery */}
                  <button
                    onClick={() => setRushDelivery(!rushDelivery)}
                    className={cn(
                      "w-full flex items-center justify-between p-4 rounded-xl border transition-all",
                      rushDelivery
                        ? "border-warning bg-badge-orange/30"
                        : "border-warning/50 bg-badge-orange/10"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                        rushDelivery ? "border-warning bg-warning" : "border-warning/50"
                      )}>
                        {rushDelivery && <Check className="w-3 h-3 text-primary-foreground" />}
                      </div>
                      <span className="text-sm font-semibold text-warning">Rush Delivery (24 hrs)</span>
                    </div>
                    <span className="text-sm font-semibold text-warning">+25%</span>
                  </button>

                  {/* Quantity Discounts */}
                  <div className="border border-border rounded-xl overflow-hidden">
                    <div className="flex items-center gap-2 p-4 border-b border-border">
                      <Zap className="w-5 h-5 text-star" />
                      <span className="text-base font-semibold text-foreground">Quantity Discounts</span>
                    </div>
                    <div className="divide-y divide-border">
                      {quantityDiscounts.map((discount, index) => (
                        <div
                          key={index}
                          className={cn(
                            "flex items-center justify-between px-4 py-3",
                            index === 0 ? "bg-success/10" : ""
                          )}
                        >
                          <span className={cn(
                            "text-sm",
                            index === 0 ? "text-success font-medium" : "text-muted-foreground"
                          )}>
                            {discount.range}
                          </span>
                          <span className={cn(
                            "text-sm font-semibold",
                            index === 0 ? "text-success" : "text-foreground"
                          )}>
                            {discount.discount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order Quantity */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-foreground">Order Quantity</span>
                      <span className="text-sm font-medium text-warning">Min Order: {product.minQuantity} pcs</span>
                    </div>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      min={product.minQuantity}
                      className="w-full h-12 px-4 bg-card border border-border rounded-xl text-lg font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent mb-3"
                    />
                    <div className="flex gap-2">
                      {quantityPresets.map((preset) => (
                        <button
                          key={preset}
                          onClick={() => setQuantity(preset)}
                          className={cn(
                            "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            quantity === preset
                              ? "bg-primary text-primary-foreground"
                              : "bg-card border border-border text-foreground hover:bg-muted"
                          )}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="border border-border rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-border">
                      <span className="text-base font-semibold text-foreground">Price Breakdown</span>
                    </div>
                    <div className="p-4 space-y-3">
                      {priceBreakdown.map((item, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{item.label}</span>
                          <span className="font-medium text-foreground">₹{item.price.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                    <div>
                      <div className="text-sm text-muted-foreground">Total Amount</div>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-success/10 text-success text-xs font-medium rounded">
                        You Save ₹0
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-foreground">₹{totalAmount.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">₹{perPiece.toFixed(2)} / piece</div>
                    </div>
                  </div>

                      {/* Action Buttons */}
                      <div className="space-y-3 pt-2">
                        <button className="w-full py-3 border-2 border-dashed border-border rounded-xl text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                          <Bookmark className="w-4 h-4" />
                          Add to Budget List
                        </button>
                        <div className="grid grid-cols-2 gap-3">
                          <button className="py-3 border border-primary text-primary rounded-xl text-sm font-semibold hover:bg-sidebar-accent transition-colors flex items-center justify-center gap-2">
                            <Plus className="w-4 h-4" />
                            Add to Campaign
                          </button>
                          <button className="py-3 border border-border text-foreground rounded-xl text-sm font-semibold hover:bg-muted transition-colors flex items-center justify-center gap-2">
                            <Download className="w-4 h-4" />
                            Custom Quote
                          </button>
                        </div>
                        <motion.button
                          className="w-full py-4 bg-primary text-primary-foreground rounded-xl text-base font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                        >
                          <ShoppingCart className="w-5 h-5" />
                          Add to Cart
                        </motion.button>
                      </div>
                    </>
                  )}

                  {/* Action Buttons for Merchandise - outside conditional */}
                  {product.category === 'MERCHANDISE' && (
                    <div className="space-y-3 pt-2">
                      <button className="w-full py-3 border-2 border-dashed border-border rounded-xl text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                        <Bookmark className="w-4 h-4" />
                        Add to Budget List
                      </button>
                      <div className="grid grid-cols-2 gap-3">
                        <button className="py-3 border border-primary text-primary rounded-xl text-sm font-semibold hover:bg-sidebar-accent transition-colors flex items-center justify-center gap-2">
                          <Plus className="w-4 h-4" />
                          Add to Campaign
                        </button>
                        <button className="py-3 border border-border text-foreground rounded-xl text-sm font-semibold hover:bg-muted transition-colors flex items-center justify-center gap-2">
                          <Download className="w-4 h-4" />
                          Custom Quote
                        </button>
                      </div>
                      <motion.button
                        className="w-full py-4 bg-primary text-primary-foreground rounded-xl text-base font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <ShoppingCart className="w-5 h-5" />
                        Add to Cart
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
