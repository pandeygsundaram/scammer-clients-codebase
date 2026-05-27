"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Share2,
  LayoutDashboard,
  ShoppingCart,
  Banknote,
  Users,
  BellRing,
  Smartphone,
  Mail,
  MessageSquare
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface CartSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: any;
}

export default function CartSuccessModal({
  isOpen,
  onClose,
  orderData,
}: CartSuccessModalProps) {
  if (!isOpen || !orderData) return null;

  const totalAmount = parseFloat(orderData.total_amount || "0");
  const items = orderData.items || [];
  const confirmedCount = items.length; // You can adjust logic based on status if needed
  const pendingCount = 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm animate-in fade-in duration-300" />

      {/* Modal Content */}
      <div className="relative w-full max-w-[800px] max-h-[90vh] bg-[#F7F7F9] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
        
        {/* Header - Sticky */}
        <div className="flex-none flex items-center justify-between p-6 bg-white border-b border-zinc-100 z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-zinc-900 leading-tight">Booking Confirmed</h2>
              <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-widest">
                PRODUCTION SLOT SUCCESSFULLY RESERVED FOR {orderData.project?.toUpperCase()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-10 w-10 rounded-full border-zinc-200">
              <Share2 className="w-4 h-4 text-zinc-500" />
            </Button>
            <Button 
              onClick={onClose}
              className="h-10 bg-zinc-900 hover:bg-zinc-800 text-white rounded-full font-semibold px-5 text-xs gap-1.5 transition-all"
            >
              RETURN TO PROJECT SETUP
              <LayoutDashboard className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Order Confirmed Card */}
          <div className="bg-white rounded-[24px] p-8 border border-zinc-100 shadow-sm text-center relative overflow-hidden">
            {/* Top Icon Badge */}
            <div className="mx-auto w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4 relative">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full shadow-sm flex items-center justify-center border border-zinc-100">
                <ShoppingCart className="w-4 h-4 text-blue-500" />
              </div>
            </div>
            
            <h3 className="text-3xl font-extrabold text-zinc-900 mb-3 tracking-tight">Order Confirmed!</h3>
            <p className="text-sm text-zinc-500 mb-8 max-w-md mx-auto font-medium">
              Your production kit is being prepared. We've sent a detailed invoice for 
              <span className="font-bold text-zinc-900 mx-1">₹{totalAmount.toLocaleString("en-IN")}</span> 
              to your email.
            </p>

            <div className="border-t border-zinc-100 border-dashed pt-6 pb-2 text-left">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest">Transaction Details</h4>
                <Badge className="bg-emerald-50 text-emerald-600 hover:bg-emerald-50 border-emerald-100 text-[10px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">
                  {orderData.payment_method === "Offline" ? "Offline by Cash" : orderData.payment_method}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-y-4 max-w-2xl text-sm">
                <div className="text-zinc-500 font-medium">Booking Reference</div>
                <div className="text-right font-semibold text-zinc-900">{orderData.order_number}</div>
                
                <div className="text-zinc-500 font-medium">Date & Time</div>
                <div className="text-right font-semibold text-zinc-900">
                  {orderData.order_date ? format(new Date(orderData.order_date), "dd MMMM yyyy, hh:mm a") : "-"}
                </div>
                
                <div className="text-zinc-500 font-medium">Payment Method</div>
                <div className="text-right font-semibold text-zinc-900">{orderData.payment_method} Transfer</div>
                
                <div className="text-zinc-500 font-medium">Resources Reserved</div>
                <div className="text-right font-semibold text-zinc-900">{items.length} Items</div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-zinc-100 flex items-center justify-between bg-zinc-50/50 rounded-2xl p-4 border border-zinc-50">
              <div className="flex items-center gap-4 text-left">
                <div className="w-12 h-12 rounded-xl bg-emerald-100/50 flex items-center justify-center">
                  <Banknote className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-0.5">Payment Method</div>
                  <div className="text-[14px] font-semibold text-zinc-900">{orderData.payment_method === "Offline" ? "Pay at Studio (Cash)" : "Paid Full Online"}</div>
                  <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Advance platform fee paid</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Net Payable</div>
                <div className="text-2xl font-bold text-zinc-900 leading-none mb-1">₹ {totalAmount.toLocaleString("en-IN")}</div>
                <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Balance at Studio</div>
              </div>
            </div>
          </div>

          {/* Acknowledgements Section */}
          <div className="bg-white rounded-[24px] p-6 border border-zinc-100 shadow-sm">
            <div className="flex items-start justify-between mb-6 border-b border-zinc-100 pb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center">
                  <Users className="w-5 h-5 text-zinc-500" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-zinc-900 leading-tight mb-0.5">Cast & Crew Acknowledgements</h3>
                  <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-widest">Auto-tracking delivery: App, SMS, Email</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center px-4">
                  <div className="text-xl font-bold text-zinc-900 leading-none">{items.length}</div>
                  <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Total</div>
                </div>
                <div className="text-center px-4 bg-emerald-50 rounded-xl py-2">
                  <div className="text-xl font-bold text-emerald-600 leading-none">{confirmedCount}</div>
                  <div className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-1">Done</div>
                </div>
                <div className="text-center px-4 bg-amber-50 rounded-xl py-2">
                  <div className="text-xl font-bold text-amber-600 leading-none">{pendingCount}</div>
                  <div className="text-[9px] font-bold text-amber-600 uppercase tracking-widest mt-1">Pending</div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1 bg-zinc-100/50 p-1 rounded-lg">
                <button className="px-4 py-1.5 bg-zinc-900 text-white rounded-md text-[11px] font-bold uppercase tracking-wider">All</button>
                <button className="px-4 py-1.5 text-zinc-500 hover:text-zinc-900 rounded-md text-[11px] font-bold uppercase tracking-wider transition-colors">Confirmed</button>
                <button className="px-4 py-1.5 text-zinc-500 hover:text-zinc-900 rounded-md text-[11px] font-bold uppercase tracking-wider transition-colors">Pending</button>
              </div>
              <Button variant="outline" size="sm" className="h-8 text-[11px] font-bold uppercase tracking-wider gap-1.5 rounded-lg text-zinc-500">
                <BellRing className="w-3.5 h-3.5" />
                Resend
              </Button>
            </div>

            {/* Table */}
            <div className="w-full">
              <div className="grid grid-cols-12 gap-4 border-b border-zinc-100 pb-2 mb-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-2">
                <div className="col-span-1">#</div>
                <div className="col-span-5">Recipient</div>
                <div className="col-span-2 text-center">Channel</div>
                <div className="col-span-2 text-center">Status</div>
                <div className="col-span-2 text-right">Action</div>
              </div>

              <div className="space-y-1">
                {items.map((item: any, idx: number) => {
                  const userDetails = item.detail?.details?.user_details || {};
                  const name = userDetails.screen_name || userDetails.registered_name || item.media_name;
                  const role = userDetails.user_type || "Cast/Crew";
                  
                  // Simple logic to mock channels/status for visual richness (can be mapped from real data)
                  const channel = idx % 3 === 0 ? "App" : idx % 3 === 1 ? "Email" : "SMS";
                  const statusText = item.payment_details?.payment_status === "pending" ? "PENDING" : "CONFIRMED";
                  const isConfirmed = statusText === "CONFIRMED";

                  return (
                    <div key={item.id} className="grid grid-cols-12 gap-4 items-center py-2.5 px-2 hover:bg-zinc-50 rounded-xl transition-colors">
                      <div className="col-span-1 text-[11px] font-medium text-zinc-400">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="col-span-5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-200 overflow-hidden flex-shrink-0 relative">
                           {/* Placeholder for avatar, could be an Image tag */}
                           <div className="absolute inset-0 bg-gradient-to-tr from-zinc-300 to-zinc-100" />
                        </div>
                        <div>
                          <div className="text-[13px] font-semibold text-zinc-900 leading-tight">{name}</div>
                          <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">{role}</div>
                        </div>
                      </div>
                      <div className="col-span-2 flex justify-center">
                        <Badge className="bg-blue-50 text-blue-600 hover:bg-blue-50 border-none text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded">
                          {channel}
                        </Badge>
                      </div>
                      <div className="col-span-2 flex justify-center">
                        <Badge className={cn(
                          "border-none text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded",
                          isConfirmed ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-50" : "bg-amber-50 text-amber-600 hover:bg-amber-50"
                        )}>
                          {statusText}
                        </Badge>
                      </div>
                      <div className="col-span-2 flex justify-end">
                        <Button variant="outline" size="sm" className="h-6 text-[9px] font-bold uppercase tracking-widest rounded px-3 text-zinc-500">
                          Audit
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-zinc-100 flex justify-between items-center px-2">
               <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                 Displaying {items.length} of {items.length} active members
               </div>
               <button className="text-[10px] font-bold text-zinc-600 hover:text-zinc-900 uppercase tracking-widest transition-colors">
                 View Full Team Audit Log
               </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
