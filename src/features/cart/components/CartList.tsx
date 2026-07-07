"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import { 
  ShoppingCart, 
  Trash2, 
  CreditCard, 
  ShieldCheck, 
  Info,
  Loader2,
  Calendar,
  Clock,
  MapPin,
  Sun,
  ChevronDown,
  Lock,
  User,
  Users,
  Newspaper,
  Pencil,
  ArrowLeft,
  X,
  Check,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import BookingRangeCalendar from "@/components/booking/BookingRangeCalendar";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRouter } from "next/navigation";
import apiClient from "@/lib/api-client";
import { adOrderAPI } from "@/lib/api/ad-order";
import { cartAPI } from "@/lib/api/cart";
import AssignLocationModal, { type BookingLocation } from "@/components/booking/AssignLocationModal";
import CallSheetSelectModal, { type CallSheetOption, fmtTime } from "@/components/booking/CallSheetSelectModal";
import { loadRazorpay } from "@/lib/scripts/razorPay";
import toast from "react-hot-toast";
import { format } from "date-fns";
import CartSuccessModal from "./CartSuccessModal";

export function CartList() {
  const { cart, isLoading, refreshCart, removeFromCart, clearCart } = useCartStore();
  const { selectedMovie } = useAuditionStore();
  const router = useRouter();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [successOrderData, setSuccessOrderData] = useState<any>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [onSuccessCallback, setOnSuccessCallback] = useState<(() => void) | null>(null);

  // Filter States. Defaults: no location yet (filled with the first from the
  // list once loaded), today's date, and the first call sheet.
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const [location, setLocation] = useState(cart.cart_values?.location || "");
  const [selectedLocation, setSelectedLocation] = useState<BookingLocation | null>(null);
  const [fromDate, setFromDate] = useState(cart.cart_values?.from_date || todayStr);
  const [toDate, setToDate] = useState(cart.cart_values?.to_date || todayStr);
  const [callSheet, setCallSheet] = useState(cart.cart_values?.call_sheet?.name || "");
  const [selectedCallSheet, setSelectedCallSheet] = useState<CallSheetOption | null>(null);

  // Dedicated picker overlays.
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isCallSheetModalOpen, setIsCallSheetModalOpen] = useState(false);

  const dateRange = useMemo(
    () => ({
      from: fromDate ? new Date(fromDate) : undefined,
      to: toDate ? new Date(toDate) : undefined,
    }),
    [fromDate, toDate]
  );

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  // Adopt any values the cart already has (without clobbering the defaults when
  // the cart has none).
  useEffect(() => {
    const cv = cart.cart_values as any;
    if (!cv) return;
    if (cv.location) setLocation(cv.location);
    if (cv.from_date) setFromDate(cv.from_date);
    if (cv.to_date) setToDate(cv.to_date);
    if (cv.call_sheet?.name) {
      setCallSheet(cv.call_sheet.name);
      setSelectedCallSheet({
        id: cv.call_sheet.id,
        existing: true,
        is_custom: !!cv.call_sheet.is_custom,
        label: cv.call_sheet.name,
        from_time: cv.call_sheet.from_time || "",
        to_time: cv.call_sheet.to_time || "",
        time: `${fmtTime(cv.call_sheet.from_time)} - ${fmtTime(cv.call_sheet.to_time)}`,
      });
    }
  }, [cart.cart_values]);

  // Seed the default location (first in the list) and call sheet (first) when
  // the cart doesn't already specify them.
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [locRes, csRes]: any = await Promise.all([
          apiClient.get("/api/breakdown/locations/"),
          apiClient.get("/api/call-sheet/"),
        ]);
        if (!mounted) return;
        const locRaw = locRes?.data?.results ?? locRes?.results ?? locRes?.data ?? locRes;
        const csRaw = csRes?.data?.results ?? csRes?.results ?? csRes?.data ?? csRes;
        const locs = Array.isArray(locRaw) ? locRaw : [];
        const sheets = Array.isArray(csRaw) ? csRaw : [];

        if (!cart.cart_values?.location && locs[0]) {
          const l = locs[0];
          const name = l.name || l.set_name || "Location";
          setSelectedLocation({ id: l.id, name, city: l.city, state: l.state });
          setLocation((prev) => prev || name);
        }
        if (!cart.cart_values?.call_sheet?.name && sheets[0]) {
          const s = sheets[0];
          setSelectedCallSheet({
            id: s.id,
            existing: true,
            is_custom: !!s.is_custom,
            label: s.name || s.code || "Call Sheet",
            from_time: s.from_time || "",
            to_time: s.to_time || "",
            time: `${fmtTime(s.from_time)} - ${fmtTime(s.to_time)}`,
          });
          setCallSheet((prev) => prev || s.name || s.code || "Call Sheet");
        }
      } catch (err) {
        console.error("Failed to seed cart defaults:", err);
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Common schedule/call-sheet chosen in the edit bar, echoed onto every line
  // item so the cart never shows stale per-item values.
  const commonFrom = fromDate;
  const commonTo = toDate;
  const commonSheetName = callSheet || "Regular";
  const commonSheetFrom = selectedCallSheet?.from_time;
  const commonSheetTo = selectedCallSheet?.to_time;
  const fmtSheet = (v?: string) => (v && /[ap]m/i.test(v) ? v : fmtTime(v));

  const groupedItems = useMemo(() => {
    return cart.items.reduce((acc, item) => {
      const cat = item.category_name || "Cast";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {} as Record<string, typeof cart.items>);
  }, [cart.items]);

  const handleUpdateSettings = async () => {
    try {
      const payload: any = { from_date: fromDate, to_date: toDate };

      // Location: existing -> PK; brand-new -> new_location object.
      if (selectedLocation?.id) {
        payload.location = selectedLocation.id;
      } else if (selectedLocation?.name) {
        payload.new_location = {
          name: selectedLocation.name,
          address: selectedLocation.area,
          city: selectedLocation.city,
          state: selectedLocation.state,
          pincode: selectedLocation.pincode,
          google_map_url: selectedLocation.link,
          set_name: selectedLocation.name,
        };
      }

      // Call sheet: existing -> list of PKs; custom -> custom_call_sheet object.
      if (selectedCallSheet?.is_custom) {
        payload.custom_call_sheet = [
          {
            name: selectedCallSheet.label,
            from_time: selectedCallSheet.from_time,
            to_time: selectedCallSheet.to_time,
          },
        ];
      } else if (selectedCallSheet?.id) {
        payload.call_sheet = [selectedCallSheet.id];
      }

      const ok = await cartAPI.updateCartValues(payload);
      if (!ok) throw new Error("update failed");
      // Push the common location + call sheet onto every line item.
      await cartAPI.applyCartChanges();
      await refreshCart();
      setIsEditingSettings(false);
      toast.success("Production settings updated");
    } catch (error) {
      toast.error("Failed to update settings");
    }
  };

  const handleCheckout = async (paymentMethod: "online" | "studio", onSuccess: () => void) => {
    if (cart.items.length === 0) return;

    setIsCheckingOut(true);
    try {
      const cartItemIds = cart.items.map(item => String(item.id));
      const paymentInitRes: any = await adOrderAPI.initiateCartPayment({
        purpose: paymentMethod === "online" ? "order_payment" : "platform_fee",
        cart_item_ids: cartItemIds
      });

      // The backend might return data directly or wrapped in `data`
      const orderData = paymentInitRes?.data || paymentInitRes;

      if (!orderData || (!paymentInitRes?.status && paymentInitRes?.status !== undefined)) {
        throw new Error(paymentInitRes?.message || "Failed to initiate payment");
      }

      // Extract transaction details
      const transactionId = orderData.transaction_id || orderData.id;
      const razorpayOrderId = orderData.razorpay_order_id || orderData.order_id;
      const amount = orderData.amount || Math.round((paymentMethod === "online" ? cart.total : 10) * 100);
      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY || orderData?.key || "rzp_test_vIgLtuGbYTrRnc";

      if (!razorpayOrderId) throw new Error("Razorpay order ID missing from backend response.");

      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Razorpay SDK failed to load");

      const options = {
        key: razorpayKey,
        amount: amount,
        currency: orderData.currency || "INR",
        name: "CineArtery",
        description: paymentMethod === "online" ? "Full Talent Booking" : "Talent Booking Platform Fee",
        order_id: razorpayOrderId,
        handler: async (response: any) => {
          try {
            toast.loading("Verifying payment...");
            const verifyRes: any = await adOrderAPI.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            toast.dismiss();
            // Assuming successful verification (verifyRes might not have a strict status boolean)
            if (verifyRes?.status === false) {
               throw new Error(verifyRes?.message || "Payment verification failed");
            }

            toast.loading("Confirming booking...");
            const bookingRes: any = await adOrderAPI.createOrder({
              transaction_id: transactionId,
              movie: (selectedMovie as any)?.movie?.id || selectedMovie?.id
            });
            toast.dismiss();

            if (bookingRes?.status || bookingRes?.transaction_id || bookingRes?.id || typeof bookingRes === 'object') {
              toast.success("Booking completed successfully!");
              setSuccessOrderData(bookingRes?.data || bookingRes);
              setOnSuccessCallback(() => onSuccess);
              setIsSuccessModalOpen(true);
            } else {
              throw new Error(bookingRes?.message || "Failed to create booking");
            }
          } catch (err: any) {
            toast.dismiss();
            toast.error(err.message || "An error occurred during booking finalization");
          }
        },
        prefill: {
          name: "Producer",
          email: "producer@example.com",
        },
        theme: { color: "#007FFF" }
      };

      const rzp = new (window as any).Razorpay(options);
      
      rzp.on('payment.failed', function (response: any){
        toast.error(`Payment Failed: ${response.error.description}`);
      });

      rzp.open();

    } catch (error: any) {
      toast.error(error.message || "Checkout failed");
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (isLoading && cart.items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
        <p className="text-zinc-500 font-medium">Loading your cart...</p>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="flex-1 max-w-[1320px] mx-auto w-full px-4 py-10 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-12 md:p-16 max-w-xl w-full flex flex-col items-center text-center">
          {/* Icon Container */}
          <div className="relative mb-8">
            <div className="w-[72px] h-[72px] bg-zinc-50/80 rounded-3xl border border-zinc-100 flex items-center justify-center shadow-inner">
              <ShoppingCart className="w-8 h-8 text-blue-500 stroke-[2.5px]" />
            </div>
            {/* Plus Badge */}
            <div className="absolute -top-1.5 -right-1.5 w-[22px] h-[22px] bg-blue-500 text-white rounded-full flex items-center justify-center border-2 border-white shadow-sm">
              <span className="text-[12px] font-bold leading-none mb-px">+</span>
            </div>
          </div>
          
          <h2 className="text-xl font-extrabold text-zinc-900 mb-3 tracking-tight">
            Your basket is waiting
          </h2>
          
          <p className="text-[#888888] text-[13px] leading-[1.6] max-w-[340px] mb-8 font-medium">
            Ready to start your next production? Add locations,
            cameras, and more to coordinate your shoot
            efficiently.
          </p>
          
          <Button 
            onClick={() => router.push("/audition?tab=talent")}
            className="bg-[#007AFF] hover:bg-blue-600 text-white h-[42px] px-6 rounded-2xl font-bold text-[13px] transition-all shadow-[0_8px_20px_-6px_rgba(0,122,255,0.6)] flex items-center gap-1.5"
          >
            Start Browsing
            <ChevronDown className="w-3.5 h-3.5 -rotate-90 stroke-[3px]" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-[1320px] mx-auto w-full px-4 md:px-8 lg:px-12 py-6 md:py-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6 bg-white p-5 md:p-6 rounded-[24px] border border-zinc-100 shadow-sm">
        <div className="space-y-1">
          <button 
            onClick={() => router.push("/audition?tab=talent")}
            className="flex items-center gap-2 group mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-blue-600 group-hover:-translate-x-0.5 transition-transform" />
            <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-[0.1em]">Marketplace Checkout</span>
          </button>
          <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">Order Summary</h1>
          <p className="text-zinc-500 font-medium text-sm">
            Reviewing <span className="text-zinc-900 font-semibold">{cart.total_items} {cart.total_items === 1 ? "selection" : "selections"}</span> for your upcoming production.
          </p>
        </div>
        <div className="relative group self-start">
          <button
            onClick={() => clearCart()}
            className="flex items-center gap-2 px-4 py-2 text-zinc-400 hover:text-red-500 font-medium text-[11px] uppercase tracking-wider transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear Selections
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          </button>
          {/* Irreversible-action warning (design SS) */}
          <div className="pointer-events-none absolute right-0 top-full mt-2 w-72 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[13px] leading-relaxed text-amber-800 shadow-xl opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 z-50">
            <span className="absolute -top-1.5 right-6 w-3 h-3 rotate-45 bg-amber-50 border-l border-t border-amber-200" />
            This action is irreversible. All your selected items - cast, crew, equipment and marketing - will be permanently removed from this cart.
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className={cn(
        "relative grid grid-cols-1 md:grid-cols-4 items-center gap-2 p-2 bg-white rounded-[20px] border border-zinc-100 shadow-sm mb-8 transition-all",
        isEditingSettings && "ring-2 ring-blue-500/20 border-blue-500/50"
      )}>
        <div className="flex items-center gap-3 px-4 py-3 border-r border-zinc-50">
          <div className="w-9 h-9 rounded-full bg-blue-50/50 flex items-center justify-center flex-shrink-0">
            <MapPin className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest mb-0.5">Location</p>
            {isEditingSettings ? (
              <button
                type="button"
                onClick={() => setIsLocationModalOpen(true)}
                className="flex items-center gap-1 text-[13px] font-semibold text-zinc-900 bg-zinc-50 rounded px-2 py-1 hover:bg-zinc-100 max-w-full"
              >
                <span className="truncate">{selectedLocation?.name || location || "Assign Location"}</span>
                <ChevronDown className="w-3 h-3 text-zinc-400 shrink-0" />
              </button>
            ) : (
              <p className="text-[13px] font-semibold text-zinc-900 truncate">{selectedLocation?.name || location || "Assign Location"}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 py-3 border-r border-zinc-50">
          <div className="w-9 h-9 rounded-full bg-blue-50/50 flex items-center justify-center flex-shrink-0">
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest mb-0.5">Shoot Schedule</p>
            {isEditingSettings ? (
              <button
                type="button"
                onClick={() => setIsDatePickerOpen((v) => !v)}
                className="flex items-center gap-1 text-[12px] font-semibold text-zinc-900 bg-zinc-50 rounded px-2 py-1 hover:bg-zinc-100"
              >
                {format(new Date(fromDate), "MMM d")} - {format(new Date(toDate), "MMM d")}
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>
            ) : (
              <p className="text-[13px] font-semibold text-zinc-900 truncate">
                {format(new Date(fromDate), "MMM d, yyyy")} - {format(new Date(toDate), "MMM d, yyyy")}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
            <Sun className="w-4 h-4 text-orange-500" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest mb-0.5">Call Sheet</p>
            {isEditingSettings ? (
              <button
                type="button"
                onClick={() => setIsCallSheetModalOpen(true)}
                className="flex items-center gap-1 text-[13px] font-semibold text-zinc-900 bg-zinc-50 rounded px-2 py-1 hover:bg-zinc-100 max-w-full"
              >
                <span className="truncate">{callSheet || "Select"}</span>
                {selectedCallSheet && (
                  <span className="text-[11px] text-zinc-400 font-medium">
                    {fmtTime(selectedCallSheet.from_time)} - {fmtTime(selectedCallSheet.to_time)}
                  </span>
                )}
                <ChevronDown className="w-3 h-3 text-zinc-400 shrink-0" />
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <span className="text-[13px] font-semibold text-zinc-900">{callSheet || "Regular"}</span>
                <span className="text-[11px] text-zinc-400 font-medium ml-1">
                  {selectedCallSheet
                    ? `${fmtTime(selectedCallSheet.from_time)} - ${fmtTime(selectedCallSheet.to_time)}`
                    : "07AM - 06PM"}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pr-2">
          {isEditingSettings ? (
            <div className="flex gap-2">
               <Button 
                onClick={() => setIsEditingSettings(false)}
                className="bg-zinc-100 hover:bg-zinc-200 text-zinc-600 rounded-lg font-medium text-[11px] uppercase tracking-wider h-10 px-4 cursor-pointer"
              >
                <X className="w-3.5 h-3.5 mr-1" /> Cancel
              </Button>
              <Button 
                onClick={handleUpdateSettings}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-[11px] uppercase tracking-wider h-10 px-4 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 mr-1" /> Save
              </Button>
            </div>
          ) : (
            <Button 
              onClick={() => setIsEditingSettings(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-[11px] uppercase tracking-wider h-10 px-6 gap-2 cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </Button>
          )}
        </div>

        {/* Date-range picker popover (anchored under the schedule cell) */}
        {isEditingSettings && isDatePickerOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsDatePickerOpen(false)} />
            <div className="absolute top-full left-1/4 mt-2 z-50 bg-white rounded-2xl border border-zinc-100 shadow-2xl p-4">
              <BookingRangeCalendar
                numberOfMonths={2}
                selected={dateRange as any}
                onSelect={(range: any) => {
                  if (range?.from) setFromDate(format(range.from, "yyyy-MM-dd"));
                  if (range?.to) setToDate(format(range.to, "yyyy-MM-dd"));
                }}
              />
              <div className="flex justify-end px-1 pb-1">
                <Button
                  onClick={() => setIsDatePickerOpen(false)}
                  className="h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-[12px] px-4"
                >
                  Done
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Dedicated location + call-sheet pickers (shared with BookingModal) */}
      <AssignLocationModal
        isOpen={isLocationModalOpen}
        selected={selectedLocation}
        onSave={(loc) => {
          setSelectedLocation(loc);
          if (loc?.name) setLocation(loc.name);
          setIsLocationModalOpen(false);
        }}
        onClose={() => setIsLocationModalOpen(false)}
      />
      <CallSheetSelectModal
        isOpen={isCallSheetModalOpen}
        selected={selectedCallSheet}
        onSelect={(sheet) => {
          setSelectedCallSheet(sheet);
          setCallSheet(sheet.label);
          setIsCallSheetModalOpen(false);
        }}
        onClose={() => setIsCallSheetModalOpen(false)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: LIST */}
        <div className="lg:col-span-8 space-y-6 md:space-y-8">
          {Object.entries(groupedItems).map(([category, items]) => (
            <div key={category} className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  {category.toLowerCase().includes('news') || category.toLowerCase().includes('print') ? (
                    <Newspaper className="w-4 h-4 text-blue-600" />
                  ) : category.toLowerCase().includes('cast') ? (
                    <User className="w-4 h-4 text-blue-600" />
                  ) : (
                    <Users className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-widest">{category}</h2>
                <div className="h-px flex-1 bg-zinc-100" />
                <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">{items.length} {items.length === 1 ? 'Item' : 'Items'}</span>
              </div>

              <div className="space-y-3">
                {items.map((item) => (
                  <div 
                    key={item.id}
                    className="relative bg-white rounded-2xl border border-zinc-100 p-4 hover:border-blue-100 transition-all duration-300 group"
                  >
                    <div className="flex gap-4">
                      {/* Image */}
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-zinc-50 flex-shrink-0 shadow-inner">
                        <Image
                          src={item.display_image || item.talent_image || "/placeholder-user.jpg"}
                          alt={item.display_name || "Item"}
                          fill
                          className="object-cover"
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-[15px] font-semibold text-zinc-900 truncate">{item.display_name}</h3>
                              {item.channel && (
                                <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-500 text-[9px] font-semibold uppercase tracking-widest shrink-0">
                                  {item.channel}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              {item.package_name && (
                                <span className="px-2 py-0.5 bg-blue-50/80 text-blue-600 text-[10px] font-semibold rounded uppercase tracking-wide">
                                  {item.package_name}
                                </span>
                              )}
                              {item.display_subtitle && (
                                <div className="flex items-center gap-1 text-zinc-400">
                                  <MapPin className="w-3 h-3" />
                                  <span className="text-[10px] font-medium">{item.display_subtitle}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-[9px] font-medium text-zinc-400 uppercase tracking-wider mb-0.5">Total Item Cost</p>
                            <p className="text-lg font-bold text-zinc-900 tracking-tight">
                              ₹{(item.subtotal ?? item.total)?.toLocaleString("en-IN")}
                            </p>
                            {item.gst ? (
                              <p className="text-[10px] font-medium text-zinc-400">
                                + ₹{item.gst?.toLocaleString("en-IN")} GST
                              </p>
                            ) : null}
                          </div>
                        </div>

                        {(() => {
                          // Cast & crew items follow the common shoot schedule /
                          // call sheet set in the edit bar; other items (e.g.
                          // newspaper) keep their own booking dates.
                          const isCC = item.item_type === "cast_crew";
                          const dFrom = isCC ? commonFrom || item.from_date : item.from_date;
                          const dTo = isCC ? commonTo || item.to_date : item.to_date;
                          const sheetTime =
                            commonSheetFrom && commonSheetTo
                              ? `${fmtSheet(commonSheetFrom)} - ${fmtSheet(commonSheetTo)}`
                              : "07AM - 06PM";
                          return (
                            <div className="flex items-center gap-2 mt-3 flex-wrap">
                              {(dFrom || dTo) && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50/80 rounded-xl border border-zinc-100">
                                  <Calendar className="w-3.5 h-3.5 text-zinc-400 stroke-[2.5px]" />
                                  <span className="text-[11px] font-semibold text-zinc-700">
                                    {dFrom && dTo
                                      ? `${format(new Date(dFrom), "MMM d")} - ${format(new Date(dTo), "MMM d")}`
                                      : format(new Date((dFrom || dTo) as string), "MMM d, yyyy")}
                                  </span>
                                </div>
                              )}

                              {isCC && (
                                <>
                                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50/80 rounded-xl border border-zinc-100">
                                    <Sun className="w-3.5 h-3.5 text-zinc-400 stroke-[2.5px]" />
                                    <span className="text-[11px] font-semibold text-zinc-700">
                                      {commonSheetName}{" "}
                                      <span className="text-zinc-400 font-medium ml-0.5">{sheetTime}</span>
                                    </span>
                                  </div>

                                  {dFrom && dTo && (
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50/50 rounded-xl border border-blue-100/50">
                                      <Clock className="w-3.5 h-3.5 text-blue-500 stroke-[2.5px]" />
                                      <span className="text-[11px] font-semibold text-blue-600">
                                        {(() => {
                                          const start = new Date(dFrom);
                                          const end = new Date(dTo);
                                          const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                                          return `${diff} Days`;
                                        })()}
                                      </span>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer self-center"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT COLUMN: BOOKING SUMMARY */}
        <div className="lg:col-span-4">
          <BookingSidebar 
            cart={cart} 
            selectedMovie={selectedMovie}
            onCheckout={handleCheckout}
            isCheckingOut={isCheckingOut}
            onClearCart={clearCart}
            router={router}
          />
        </div>
      </div>
      
      <CartSuccessModal 
        isOpen={isSuccessModalOpen} 
        orderData={successOrderData} 
        onClose={() => {
          setIsSuccessModalOpen(false);
          clearCart();
          router.push("/audition?tab=projectsetup");
        }} 
      />
    </div>
  );
}

function BookingSidebar({ cart, selectedMovie, onCheckout, isCheckingOut, onClearCart, router }: any) {
  const [step, setStep] = useState<"summary" | "payment" | "otp" | "success">("summary");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "studio" | null>(null);
  
  if (step === "summary") {
    return (
      <div className="sticky top-10">
        <div className="bg-white rounded-[32px] border border-zinc-100 shadow-xl shadow-zinc-50 overflow-hidden">
          <div className="p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-zinc-900 tracking-tight uppercase">Booking Summary</h3>
                <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-widest">Confirm your talent selection</p>
              </div>
            </div>

            <div className="space-y-4 mb-8 pb-6 border-b border-zinc-50">
              {cart.items.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-200" />
                    <span className="text-zinc-500 font-medium">{item.display_name || item.talent_name}</span>
                  </div>
                  <span className="text-zinc-900 font-semibold">₹{item.total?.toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
            
            <div className="space-y-3 mb-8">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Subtotal</span>
                <span className="text-sm font-semibold text-zinc-900">₹{cart.subtotal?.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Platform Services</span>
                  <Info className="w-3.5 h-3.5 text-zinc-300 cursor-pointer" />
                </div>
                <span className="text-sm font-semibold text-zinc-900">₹4,000</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">GST (18%)</span>
                </div>
                <span className="text-sm font-semibold text-zinc-900">₹{cart.gst?.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="bg-zinc-50 rounded-[24px] p-6 mb-6 border border-zinc-100">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">Total Amount</p>
                  <p className="text-[10px] font-medium text-zinc-400 uppercase italic">incl. platform + gst</p>
                </div>
                <p className="text-2xl font-bold text-zinc-900 tracking-tight">
                  <span className="text-sm text-zinc-400 mr-1">₹</span>
                  {cart.total?.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="bg-blue-50/50 rounded-[20px] p-5 mb-8 border border-blue-100/50 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">Booking Advance (30%)</p>
                <p className="text-[10px] font-medium text-blue-400 uppercase italic">To secure dates</p>
              </div>
              <p className="text-xl font-bold text-blue-600 tracking-tight">
                ₹{Math.round(cart.total * 0.3).toLocaleString("en-IN")}
              </p>
            </div>

            <Button 
              onClick={() => setStep("payment")}
              className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-semibold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-100 cursor-pointer"
            >
              Confirm Order
              <ArrowLeft className="w-4 h-4 rotate-180" />
            </Button>

            <div className="mt-8 flex items-center justify-center gap-6 opacity-40">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">SSL Secured</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Fraud Protected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "payment") {
    return (
      <div className="sticky top-10">
        <div className="bg-white rounded-[32px] border border-zinc-100 shadow-xl shadow-zinc-50 overflow-hidden">
          <div className="p-8">
            <div className="flex items-center gap-4 mb-8 cursor-pointer" onClick={() => setStep("summary")}>
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-zinc-900 tracking-tight uppercase">Select Payment</h3>
                <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">Select a payment method to proceed</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div 
                onClick={() => setPaymentMethod("online")}
                className={cn(
                  "p-5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between",
                  paymentMethod === "online" ? "border-blue-500 bg-blue-50/50" : "border-zinc-200 hover:border-blue-200"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                    paymentMethod === "online" ? "border-blue-600" : "border-zinc-300"
                  )}>
                    {paymentMethod === "online" && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900">Pay Full Amount Online</h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">Credit/Debit Card, UPI, Netbanking</p>
                  </div>
                </div>
                <CreditCard className="w-5 h-5 text-zinc-400" />
              </div>

              <div 
                onClick={() => setPaymentMethod("studio")}
                className={cn(
                  "p-5 rounded-2xl border cursor-pointer transition-all",
                  paymentMethod === "studio" ? "border-blue-500 bg-white shadow-sm" : "border-zinc-200 hover:border-blue-200"
                )}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                      paymentMethod === "studio" ? "border-blue-600 bg-blue-600" : "border-zinc-300"
                    )}>
                      {paymentMethod === "studio" && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-900">Pay at Studio</h4>
                      <p className="text-[11px] text-zinc-500 mt-0.5">Book with small fee, pay rest at venue</p>
                    </div>
                  </div>
                  <div className="px-2.5 py-1 bg-blue-50 text-blue-600 text-[10px] font-semibold rounded-md">CASH</div>
                </div>

                {paymentMethod === "studio" && (
                  <div className="pl-9 space-y-4 mt-3">
                    <div className="relative pl-6 border-l-2 border-zinc-100">
                      <div className="absolute -left-[9px] top-0 w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-[9px] font-semibold">1</div>
                      <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-widest mb-1.5">Booking Confirmation Charges</p>
                      <div className="flex items-center justify-between bg-zinc-50 p-3 rounded-lg border border-zinc-200/50">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-zinc-900">₹10</span>
                          <span className="text-[11px] text-zinc-500">Platform Fee</span>
                        </div>
                        <span className="text-[10px] font-medium text-blue-600 bg-blue-50/50 border border-blue-100 px-2 py-1 rounded-md">Generates OTP</span>
                      </div>
                    </div>

                    <div className="relative pl-6 border-l-2 border-zinc-100">
                      <div className="absolute -left-[9px] top-0 w-4 h-4 bg-zinc-200 text-zinc-600 rounded-full flex items-center justify-center text-[9px] font-semibold">2</div>
                      <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">Pay to Vendor</p>
                      <div className="flex items-center justify-between bg-zinc-50/50 p-3 rounded-lg border border-zinc-200/50 opacity-80">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-zinc-900">₹{cart.total?.toLocaleString("en-IN")}</span>
                          <span className="text-[11px] text-zinc-500">Balance</span>
                        </div>
                        <span className="text-[10px] font-medium text-zinc-500 bg-zinc-100/80 px-2 py-1 rounded-md">Cash / UPI</span>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50/50 p-3 rounded-lg flex items-start gap-2.5 border border-blue-100/50">
                      <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                      <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
                        You&apos;ll receive a <span className="font-semibold">booking OTP</span> immediately after paying the ₹10 fee. Show this OTP at the studio to verify and start your session.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-zinc-50 rounded-[24px] p-6 mb-8 border border-zinc-100">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-semibold text-zinc-900 uppercase tracking-wider mb-1">Total Amount</p>
                  <p className="text-[10px] font-medium text-zinc-500 uppercase italic">incl. platform + gst</p>
                </div>
                <p className="text-2xl font-bold text-zinc-900 tracking-tight">
                  <span className="text-sm text-zinc-400 mr-1">₹</span>
                  {cart.total?.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <Button 
              onClick={() => {
                if (paymentMethod) {
                  onCheckout(paymentMethod, () => {
                    setStep(paymentMethod === "online" ? "success" : "otp");
                  });
                }
              }}
              disabled={!paymentMethod || isCheckingOut}
              className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100"
            >
              {isCheckingOut ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Confirm Payment
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <div className="sticky top-10">
        <div className="bg-white rounded-[32px] border border-zinc-100 shadow-xl shadow-zinc-50 overflow-hidden text-center p-8">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-xl font-black text-zinc-900 mb-2">Enter Verification Code</h3>
          <p className="text-xs text-zinc-500 mb-8 max-w-[250px] mx-auto">
            A 6-digit OTP has been sent to your registered mobile number
          </p>

          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <input 
                key={i}
                type="text"
                maxLength={1}
                className="w-10 h-12 border border-zinc-200 rounded-xl text-center text-lg font-bold focus:border-blue-500 focus:outline-none"
              />
            ))}
          </div>

          <p className="text-xs text-zinc-400 mb-8">
            Didn&apos;t receive the code? <button className="text-blue-600 font-bold hover:underline">Resend OTP</button>
          </p>

          <div className="bg-zinc-50 rounded-xl p-4 flex items-center justify-between border border-zinc-100 mb-8 text-left">
            <div>
              <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Payable at Venue</p>
              <p className="text-xl font-black text-zinc-900">₹{cart.total?.toLocaleString("en-IN")}</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
              <Check className="w-4 h-4 text-green-600" />
            </div>
          </div>

          <div className="flex gap-4">
            <Button 
              variant="outline" 
              onClick={() => setStep("payment")}
              className="flex-1 h-12 rounded-xl border-zinc-200 font-bold"
            >
              Back
            </Button>
            <Button 
              onClick={() => setStep("success")}
              className="flex-1 h-12 bg-blue-400 hover:bg-blue-500 text-white rounded-xl font-bold"
            >
              Verify & Book
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="sticky top-10">
        <div className="bg-white rounded-[32px] border border-zinc-100 shadow-xl shadow-zinc-50 overflow-hidden p-8 text-center">
           <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 relative">
            <Check className="w-10 h-10 text-green-500" />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-blue-500" />
            </div>
          </div>
          
          <h3 className="text-2xl font-black text-zinc-900 mb-2">Order Confirmed!</h3>
          <p className="text-xs text-zinc-500 mb-8">
            Your production kit is being prepared. We&apos;ve sent a detailed invoice for <strong>₹{cart.total?.toLocaleString("en-IN")}</strong> to your email.
          </p>

          <div className="text-left bg-zinc-50 rounded-2xl p-6 space-y-4 mb-8">
             <div className="flex justify-between items-center pb-4 border-b border-zinc-200/50">
               <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Transaction Details</span>
               <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">Offline by Cash</span>
             </div>
             
             <div className="flex justify-between text-xs">
               <span className="text-zinc-500">Booking Reference</span>
               <span className="font-bold text-zinc-900">ORD - {Math.floor(Math.random() * 90000000) + 10000000}</span>
             </div>
             <div className="flex justify-between text-xs">
               <span className="text-zinc-500">Date & Time</span>
               <span className="font-bold text-zinc-900">{format(new Date(), "dd MMMM yyyy, hh:mm a")}</span>
             </div>
             <div className="flex justify-between text-xs">
               <span className="text-zinc-500">Resources Reserved</span>
               <span className="font-bold text-zinc-900">{cart.total_items} Items</span>
             </div>
          </div>

          <Button 
            onClick={() => {
               onClearCart();
               router.push("/audition?tab=talent");
            }}
            className="w-full h-14 bg-zinc-900 hover:bg-black text-white rounded-xl font-bold transition-all"
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
