// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/components/CartDrawer.tsx
// ─────────────────────────────────────────────

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, X, Download, FileText, Trash2, CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CartItem } from '@/types/ads';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
}

export function CartDrawer({ isOpen, onClose, cartItems, onRemoveItem, onClearCart }: CartDrawerProps) {
  const subtotal = cartItems.reduce((sum, item) => sum + item.totalPrice / 1.18, 0);
  const gst = subtotal * 0.18;
  const total = subtotal + gst;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 right-0 w-[400px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#6B2FE0]" />
                <h2 className="text-lg font-semibold text-[#0E1116]">Cart ({cartItems.length})</h2>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-500" />
              </Button>
            </div>

            {cartItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                  <ShoppingCart className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-700">Your cart is empty</p>
                <p className="text-xs text-gray-400 mt-1">Browse packages and add them here</p>
              </div>
            ) : (
              <>
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {cartItems.map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-gray-50 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                              <Badge className="bg-[#6B2FE0] hover:bg-[#6B2FE0] text-white text-[10px] border-0">{item.package.platform}</Badge>
                              <Badge variant="secondary" className="text-[10px]">{item.package.pricingModel}</Badge>
                            </div>
                            <p className="text-sm font-medium text-[#0E1116] line-clamp-2">{item.package.title}</p>
                            <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                              <CalendarIcon className="w-3 h-3" />
                              {item.startDate && item.endDate
                                ? `${format(item.startDate, 'MMM dd')} – ${format(item.endDate, 'MMM dd, yyyy')}`
                                : `${item.duration} day${item.duration !== 1 ? 's' : ''}`
                              }
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-[#E63946]/10 hover:text-[#E63946] flex-shrink-0"
                            onClick={() => onRemoveItem(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        {item.selectedMetrics && Object.keys(item.selectedMetrics).length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(item.selectedMetrics).map(([metric, value]) =>
                              value > 0 ? (
                                <Badge key={metric} variant="outline" className="text-[10px]">
                                  {metric}: {value.toLocaleString()}
                                </Badge>
                              ) : null
                            )}
                          </div>
                        )}

                        {(item.targetRegion || item.languages) && (
                          <div className="space-y-1 text-xs">
                            {item.targetRegion && (
                              <div className="text-gray-500">
                                Region: <span className="text-gray-700 font-medium">{item.targetRegion}{item.targetState ? ` — ${item.targetState}` : ''}</span>
                              </div>
                            )}
                            {item.languages && item.languages.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {item.languages.map(l => (
                                  <Badge key={l} variant="secondary" className="text-[10px] h-4">{l}</Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        <Separator />
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">Total</span>
                          <span className="text-sm font-bold text-[#E63946]">
                            ₹{item.totalPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </span>
                        </div>

                        {item.package.offer && (
                          <div className="bg-green-50 border border-green-200 rounded-lg px-2.5 py-1 text-xs text-green-700">
                            🎉 {item.package.offer}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>

                {/* Footer */}
                <div className="border-t border-gray-200 p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="text-[#0E1116]">₹{subtotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">GST (18%)</span>
                      <span className="text-[#0E1116]">₹{gst.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-sm font-semibold text-[#0E1116]">Total</span>
                      <span className="text-base font-bold text-[#E63946]">
                        ₹{total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>

                  <Button
                    className="w-full bg-[#E63946] hover:bg-[#E63946]/90 text-white h-11"
                    onClick={() => toast.success('Proceeding to checkout...')}
                  >
                    Checkout
                  </Button>

                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" className="gap-1.5 hover:border-[#6B2FE0] hover:text-[#6B2FE0]"
                      onClick={() => toast.success('Proposal exported as PDF')}>
                      <Download className="w-3.5 h-3.5" /> Export PDF
                    </Button>
                    <Button variant="outline" size="sm" className="gap-1.5 hover:border-[#6B2FE0] hover:text-[#6B2FE0]"
                      onClick={() => toast.success('Quote request sent')}>
                      <FileText className="w-3.5 h-3.5" /> Request Quote
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs text-[#d4183d] hover:bg-[#d4183d]/5 hover:text-[#d4183d]"
                    onClick={onClearCart}
                  >
                    Clear Cart
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
