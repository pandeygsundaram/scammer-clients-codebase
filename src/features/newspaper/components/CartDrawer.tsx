// components/newspaper/CartDrawer.tsx — WITH BILLBOARD SUPPORT

'use client';

import { X, ShoppingCart, Trash2, Download, MessageSquare, Radio, MapPin } from 'lucide-react';
import { useCartStore } from "@/store/useCartStore";

import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { cart, removeFromCart, clearCart, isLoading } = useCartStore();


  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [open]);

  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50" onClick={onClose}
          />

          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Media Proposal Builder</h2>
                <p className="text-sm text-gray-600">
                  {cart.total_items} item{cart.total_items !== 1 ? 's' : ''} in your cart
                </p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {cart.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full px-6 py-16 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <ShoppingCart className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Your cart is empty</h3>
                  <p className="text-sm text-gray-600 mb-6">Add advertising packages to get started</p>
                  <button onClick={onClose} className="px-6 py-2.5 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors">
                    Browse Packages
                  </button>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  <AnimatePresence mode="popLayout">
                    {cart.items.map((item, index) => {
                      const fallbackId = item.id ?? item.media ?? item.newspaper_id ?? item.radio_id ?? item.billboard_id ?? index;
                      const isBillboard = item.item_type === 'billboard';
                      const isRadio = item.item_type === 'broadcast';

                      return (
                        <motion.div
                          key={fallbackId}
                          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -100 }}
                          transition={{ duration: 0.2 }} layout
                          className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex gap-3">
                            {/* Icon */}
                            <div className={`w-16 h-16 rounded-lg flex items-center justify-center text-2xl flex-shrink-0 ${
                              isBillboard
                                ? 'bg-gradient-to-br from-orange-100 to-orange-200'
                                : isRadio
                                  ? 'bg-gradient-to-br from-purple-100 to-purple-200'
                                  : 'bg-gradient-to-br from-blue-100 to-blue-200'
                            }`}>
                              {isBillboard ? (
                                <MapPin className="w-8 h-8 text-orange-600" />
                              ) : isRadio ? (
                                <Radio className="w-8 h-8 text-purple-600" />
                              ) : '📰'}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <h3 className="font-bold text-gray-900 mb-0.5">
                                    {isBillboard
                                      ? (item.billboard_name || 'Billboard')
                                      : isRadio
                                        ? (item.radio_name || 'Radio Station')
                                        : (item.newspaper_name || 'Newspaper')}
                                  </h3>
                                  <p className="text-xs text-gray-600 line-clamp-1">
                                    {isBillboard
                                      ? (item.billboard_location || 'Outdoor Advertising')
                                      : isRadio
                                        ? (item.radio_description || 'FM Radio')
                                        : (item.newspaper_description || 'Premium Daily')}
                                  </p>
                                  <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full ${
                                    isBillboard
                                      ? 'bg-orange-100 text-orange-700'
                                      : isRadio
                                        ? 'bg-purple-100 text-purple-700'
                                        : 'bg-blue-100 text-blue-700'
                                  }`}>
                                    {isBillboard ? 'Billboard' : isRadio ? 'Radio' : 'Print'}
                                  </span>
                                </div>
                                <button
                                  onClick={() => {
                                    const idToDelete = item.id;
                                    if (idToDelete) removeFromCart(idToDelete);
                                  }}
                                  disabled={isLoading}
                                  className="p-1.5 hover:bg-red-50 rounded-lg transition-colors ml-2 disabled:opacity-50"
                                >
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </button>
                              </div>

                              {/* Item-specific details */}
                              <div className="space-y-1.5 mb-3">
                                {isBillboard ? (
                                  <>
                                    {item.billboard_city && (
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-600">City:</span>
                                        <span className="font-medium text-gray-900">{item.billboard_city}</span>
                                      </div>
                                    )}
                                    {item.billboard_area_type && (
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-600">Area Type:</span>
                                        <span className="font-medium text-gray-900">{item.billboard_area_type}</span>
                                      </div>
                                    )}
                                    {item.billboard_status && (
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-600">Status:</span>
                                        <span className="font-medium text-gray-900">{item.billboard_status}</span>
                                      </div>
                                    )}
                                    {item.billboard_price_details?.tax_percentage != null && (
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-600">GST:</span>
                                        <span className="font-medium text-gray-900">{item.billboard_price_details.tax_percentage}%</span>
                                      </div>
                                    )}
                                  </>
                                ) : isRadio ? (
                                  <>
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="text-gray-600">Time Slot:</span>
                                      <span className="font-medium text-gray-900">{item.time_slot_display || 'Morning'}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="text-gray-600">Duration:</span>
                                      <span className="font-medium text-gray-900">{item.duration || 30} seconds</span>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="text-gray-600">Format:</span>
                                      <span className="font-medium text-gray-900">{item.format_display || 'Half Page'}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="text-gray-600">Position:</span>
                                      <span className="font-medium text-gray-900">{item.position_display || 'Main'}</span>
                                    </div>
                                  </>
                                )}

                                {!isBillboard && (
                                  <>
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="text-gray-600">Days:</span>
                                      <span className="font-medium text-gray-900">
                                        {(item.selected_days || item.ad_days || []).join(', ') || 'N/A'}
                                      </span>
                                    </div>
                                    {item.insertions && item.insertions > 1 && (
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-600">Insertions:</span>
                                        <span className="font-medium text-gray-900">{item.insertions}</span>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>

                              {/* Total */}
                              <div className="pt-3 border-t border-gray-200">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-semibold text-gray-900">Total</span>
                                  <span className="text-lg font-bold text-gray-900">
                                    ₹{(item.total || 0).toLocaleString('en-IN')}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {cart.items.length > 0 && (
                    <button
                      onClick={clearCart} disabled={isLoading}
                      className="w-full py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium disabled:opacity-50"
                    >
                      Clear All Items
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.items.length > 0 && (
              <div className="bg-white border-t border-gray-200 px-6 py-4 shrink-0">
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold text-gray-900">₹{cart.subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">GST</span>
                    <span className="font-semibold text-gray-900">₹{cart.gst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-lg pt-2 border-t border-gray-200">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="font-bold text-gray-900">₹{cart.total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => toast.success('Proposal download started')}
                    className="w-full py-3 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download Proposal (PDF)
                  </button>
                  <button
                    onClick={() => toast.success('Quote request submitted')}
                    className="w-full py-3 border-2 border-gray-900 text-gray-900 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" /> Request Custom Quote
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
