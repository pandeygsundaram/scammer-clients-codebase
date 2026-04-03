// components/workspace/hoardings/HoardingGSTConfiguration.tsx

import { useEffect, useMemo, useState } from "react";
import { Info, Loader2, Save } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { hoardingAgencyProfileAPI } from "@/lib/api/PublicationProfiles/hoardingAgencyProfile";

interface HoardingGSTConfigurationProps {
  onSave?: (gstRate: number) => void;
}

const GST_OPTIONS = [0, 5, 12, 18, 28];

export function HoardingGSTConfiguration({ onSave }: HoardingGSTConfigurationProps) {
  const [gstRate, setGstRate] = useState<number>(18);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  const exampleCost = 100000;
  const multiplier = useMemo(() => 1 + gstRate / 100, [gstRate]);
  const gstAmount = useMemo(() => (exampleCost * gstRate) / 100, [gstRate]);
  const totalAmount = useMemo(() => exampleCost + gstAmount, [gstAmount]);

  useEffect(() => { void loadGSTRate(); }, []);

  const loadGSTRate = async () => {
    try {
      setLoading(true);
      const profile = await hoardingAgencyProfileAPI.getProfile();
      if (!profile) { setProfileId(null); setGstRate(18); return; }
      const rate = profile.campaign_tax ?? 18;
      setGstRate(typeof rate === 'string' ? parseFloat(rate as any) : rate);
      setProfileId(profile.id);
    } catch (error) {
      console.error("Error loading GST rate:", error);
      toast.error("Failed to load GST configuration");
      setGstRate(18); setProfileId(null);
    } finally { setLoading(false); }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await hoardingAgencyProfileAPI.updateGST(gstRate);
      toast.success("GST rate updated successfully");
      onSave?.(gstRate);
    } catch (error) {
      console.error("Error saving GST rate:", error);
      toast.error("Failed to save GST rate");
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden max-w-2xl">
        <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
          <h3 className="text-lg font-medium text-slate-800">GST Configuration</h3>
          <p className="text-sm text-slate-500 mt-1">Set the Goods and Services Tax rate for billboard bookings</p>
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
        <h3 className="text-lg font-medium text-slate-800">GST Configuration</h3>
        <p className="text-sm text-slate-500 mt-1">Set the Goods and Services Tax rate for billboard bookings</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Info Box */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
          <p className="text-xs text-blue-700 leading-relaxed">
            <span className="font-semibold">Calculation Note:</span> GST is applied on top of the billboard rental price.
            Total Payable = Base Rental + Installation + Printing + (Subtotal × GST Rate / 100).
          </p>
        </div>

        {/* GST Rate Selection */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">GST Rate (%)</label>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex gap-3">
              {GST_OPTIONS.map((rate) => (
                <motion.button
                  key={rate} type="button" onClick={() => setGstRate(rate)}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className={`relative h-14 w-24 rounded-lg border-2 transition-all ${
                    gstRate === rate ? "border-[#4880FF] bg-[#F0F5FF]" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex flex-col items-center justify-center h-full">
                    <span className={`text-base font-medium ${gstRate === rate ? "text-[#4880FF]" : "text-slate-900"}`}>{rate}%</span>
                    <span className={`text-[10px] mt-0.5 ${gstRate === rate ? "text-[#4880FF]" : "text-slate-500"}`}>{(1 + rate / 100).toFixed(2)}x</span>
                  </div>
                  {gstRate === rate && (
                    <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#4880FF] rounded-full flex items-center justify-center">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
            <div className="h-14 px-4 bg-[#F0F5FF] border border-[#D6E4FF] rounded-lg flex items-center text-[#4880FF] font-medium text-sm">
              Multiplier: {multiplier.toFixed(2)}x
            </div>
          </div>
          <p className="text-xs text-slate-500">Selected Rate: <span className="font-medium text-slate-700">{gstRate}%</span></p>
        </div>

        {/* Example Calculation */}
        <div className="bg-[#F8FAFC] p-4 rounded-lg border border-slate-100">
          <p className="text-xs font-medium text-slate-600 mb-1">Example Calculation:</p>
          <div className="flex items-center gap-2 text-sm flex-wrap">
            <span className="text-slate-600">Subtotal ₹{exampleCost.toLocaleString("en-IN")}</span>
            <span className="text-slate-400">+</span>
            <span className="text-slate-600">GST ₹{gstAmount.toLocaleString("en-IN")}</span>
            <span className="text-slate-400">=</span>
            <span className="font-semibold text-slate-900">Total ₹{totalAmount.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-2 flex justify-end">
          <motion.button
            onClick={handleSave} disabled={saving}
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
            className="h-11 bg-[#4880FF] hover:bg-[#3b6acc] text-white font-medium text-sm shadow-sm px-6 rounded-md flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
          >
            {saving ? (<><Loader2 className="h-4 w-4 animate-spin" />Saving…</>) : (<><Save className="h-4 w-4" />Save Changes</>)}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
