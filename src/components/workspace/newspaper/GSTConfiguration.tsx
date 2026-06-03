import React, { useEffect, useMemo, useState } from "react";
import { Info, Loader2, Save } from "lucide-react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { agencyProfileAPI } from "@/lib/api/PublicationProfiles/agencyProfile";

type MediaType = "newsagency" | "magazine";

interface GSTConfigurationProps {
  onSave?: (gstRate: number) => void;
  mediaType?: MediaType;
}

// Predefined GST options - ideally these would come from backend
const GST_OPTIONS = [0, 5, 18, 40];

export function GSTConfiguration({ onSave, mediaType = "newsagency" }: GSTConfigurationProps) {
  const [gstRate, setGstRate] = useState<number>(5);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  const exampleCost = 100000;

  const multiplier = useMemo(() => 1 + gstRate / 100, [gstRate]);
  const gstAmount = useMemo(() => (exampleCost * gstRate) / 100, [gstRate]);
  const totalAmount = useMemo(() => exampleCost + gstAmount, [gstAmount]);

  const mediaTypeRef = React.useRef(mediaType);
  mediaTypeRef.current = mediaType;

  useEffect(() => {
    void loadGSTRate();
    // We intentionally read mediaTypeRef.current inside loadGSTRate so the
    // dependency array stays a constant size of 0, avoiding the React warning
    // about changing array size between renders during hot reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadGSTRate = async () => {
    try {
      setLoading(true);
      const profile = await agencyProfileAPI.getProfile(mediaTypeRef.current);

      // ✅ FIX: handle null profile (new user / no profile yet)
      if (!profile) {
        setProfileId(null);
        setGstRate(5);
        console.log("No profile found yet. Using default GST rate (5%).");
        return;
      }

      const initialRate = profile.campaign_tax ?? 5;
      setGstRate(initialRate);
      setProfileId(profile.id);
    } catch (error) {
      console.error("Error loading GST rate:", error);
      toast.error("Failed to load GST configuration");
      setGstRate(5);
      setProfileId(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await agencyProfileAPI.updateGST(gstRate, mediaType);
      toast.success("GST rate updated successfully");
      onSave?.(gstRate);
    } catch (error) {
      console.error("Error saving GST rate:", error);
      toast.error("Failed to save GST rate");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden max-w-2xl">
        <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
          <h3 className="text-lg font-medium text-slate-800">GST Configuration</h3>
          <p className="text-sm text-slate-500 mt-1">Set the Goods and Services Tax rate for ad bookings</p>
        </div>
        <div className="p-6 flex items-center justify-center gap-2 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-[#4880FF]" />
          <span className="text-sm">Loading GST configuration…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden max-w-2xl">
      <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
        <h3 className="text-[18ps] font-medium text-[#1D293D]">GST Configuration</h3>
        <p className="text-sm text-slate-500 mt-1">Set the Goods and Services Tax rate for ad bookings</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Info Box */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-3 h-3 text-[#1447E6] mt-1 shrink-0" />
          <p className="text-[12px] text-[#1447E6] leading-relaxed">
            <span className="font-semibold">Calculation Note:</span> GST is applied on top of the final calculated price (Base Price × Position × Day). 
            Total Payable = Final Price + (Final Price × GST Rate / 100).
          </p>
        </div>

        {/* GST Rate Selection */}
        <div className="space-y-3">
          <label className="block text-[12px] font-bold uppercase text-[#62748E]">
            Select GST Slab
          </label>

          {/* Buttons + Multiplier (same row) */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex gap-3 w-full">
              {GST_OPTIONS.map((rate) => (
                <motion.button
                  key={rate}
                  type="button"
                  onClick={() => setGstRate(rate)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative h-14 w-[25%] rounded-lg border-2 transition-all ${
                    gstRate === rate
                      ? "border-[#4880FF] bg-[#EEF4FF]"
                      : "border-[#E2E8F0] bg-[#FFFFFF] hover:border-[[#4880FF]] hover:bg-[#EEF4FF]"
                  }`}
                >
                  <div className="flex flex-col items-center justify-center h-full">
                    <span
                      className={`text-[22px] font-[600] ${
                        gstRate === rate ? "text-[#4880FF]" : "text-slate-900"
                      }`}
                    >
                      {rate}<span
                      className={`text-[13px] font-[500] ${
                        gstRate === rate ? "text-[#4880FF]" : "text-slate-900"
                      }`}
                    >%</span>
                    </span>
                    {/* <span
                      className={`text-[10px] mt-0.5 ${
                        gstRate === rate ? "text-[#4880FF]" : "text-slate-500"
                      }`}
                    >
                      {(1 + rate / 100).toFixed(2)}x
                    </span> */}
                  </div>

                  {gstRate === rate && (
                    <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#4880FF] rounded-full flex items-center justify-center">
                      <svg
                        className="w-2.5 h-2.5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Multiplier chip beside buttons */}
            {/* <div className="h-14 px-4 bg-[#F0F5FF] border border-[#D6E4FF] rounded-lg flex items-center text-[#4880FF] font-medium text-sm">
              Multiplier: {multiplier.toFixed(2)}x
            </div> */}
          </div>

          <p className="text-sm text-slate-500">
            Selected Rate: <span className="font-medium text-slate-700">{gstRate}%</span>
          </p>
        </div>

        {/* Example Calculation */}
        <div className="bg-[#F8FAFC] p-4 rounded-lg border border-slate-100">
          <p className="text-xs font-medium text-slate-600 mb-1">
            Example Calculation:
          </p>
          <div className="flex items-center gap-2 text-sm flex-wrap">
            <span className="text-slate-600">
              Cost ₹{exampleCost.toLocaleString("en-IN")}
            </span>
            <span className="text-slate-400">+</span>
            <span className="text-slate-600">
              GST ₹{gstAmount.toLocaleString("en-IN")}
            </span>
            <span className="text-slate-400">=</span>
            <span className="font-semibold text-slate-900">
              Total ₹{totalAmount.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-2 flex justify-start">
          <motion.button
            onClick={handleSave}
            disabled={saving}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="h-11 bg-[#4880FF] hover:bg-[#3b6acc] text-white font-medium text-sm shadow-sm px-6 rounded-md flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
