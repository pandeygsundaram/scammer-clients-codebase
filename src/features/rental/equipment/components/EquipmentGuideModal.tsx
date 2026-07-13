"use client";

import { X, ShieldCheck, HelpCircle, FileText, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/Modal";

interface EquipmentGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const EquipmentGuideModal = ({ open, onClose }: EquipmentGuideModalProps) => {
  if (!open) return null;

  return (
    <Modal onClose={onClose}>
      <div className="relative z-10 w-full max-w-[650px] bg-white shadow-2xl flex flex-col animate-in zoom-in-95 fade-in duration-200 rounded-2xl h-[80vh]">
        {/* Header */}
        <div className="shrink-0 border-b border-zinc-200 bg-white px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#007FFF]" />
              Equipment Inventory Guide
            </h2>
            <p className="text-[12px] text-zinc-500 mt-0.5">
              Best practices for listing and managing your production gear
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-zinc-400 hover:text-zinc-600 rounded-full"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quality Standards Section */}
          <div className="space-y-3">
            <h3 className="text-[14px] font-semibold text-zinc-800 flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
              Quality & Condition Standards
            </h3>
            <div className="grid grid-cols-1 gap-2 text-[13px] text-zinc-600">
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                <span className="font-semibold text-zinc-900">Excellent Condition:</span> Gear has minor or no cosmetic wear, behaves flawlessly, and has clean optical glass / sensor elements.
              </div>
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                <span className="font-semibold text-zinc-900">Good Condition:</span> Gear shows normal signs of production use (minor scratches, rub marks), but functions perfectly mechanically and electronically.
              </div>
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                <span className="font-semibold text-zinc-900">Fair Condition:</span> Gear has noticeable cosmetic wear or minor operational quirks, but remains fully usable for standard setups. Must be disclosed to producers.
              </div>
            </div>
          </div>

          {/* Checklist for listings */}
          <div className="space-y-3">
            <h3 className="text-[14px] font-semibold text-zinc-800 flex items-center gap-2">
              <FileText className="h-4.5 w-4.5 text-[#007FFF]" />
              Listing Requirements Checklist
            </h3>
            <ul className="space-y-2.5 text-[13px] text-zinc-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle className="h-4.5 w-4.5 text-[#007FFF] shrink-0 mt-0.5" />
                <span>
                  <strong>Full Kit Contents:</strong> Ensure you detail all included accessories (cables, mounts, batteries, chargers) under the <em>Kit List</em> section so the producer knows exactly what they are receiving.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle className="h-4.5 w-4.5 text-[#007FFF] shrink-0 mt-0.5" />
                <span>
                  <strong>Serial Numbers:</strong> Store accurate serial numbers for each item for verification during handovers and insurance logs.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle className="h-4.5 w-4.5 text-[#007FFF] shrink-0 mt-0.5" />
                <span>
                  <strong>Rental Pricing:</strong> Set competitive daily and weekly rates. Standard weekly rate calculation is typically 3x to 4x the daily rate.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle className="h-4.5 w-4.5 text-[#007FFF] shrink-0 mt-0.5" />
                <span>
                  <strong>Accurate Specifications:</strong> Providing detailed resolution, sensor formats, mount systems, and codecs speeds up booking requests by up to 40%.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-b border-zinc-200 bg-white px-6 py-4 flex items-center justify-end rounded-b-2xl">
          <Button
            type="button"
            className="h-9 text-[12px] bg-[#007FFF] hover:bg-[#0066CC]"
            onClick={onClose}
          >
            Got it, thanks!
          </Button>
        </div>
      </div>
    </Modal>
  );
};
