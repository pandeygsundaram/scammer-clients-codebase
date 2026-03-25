// components/workspace/hoardings/HoardingPublicationDetails.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Save, X, Loader2, Building2, MapPin, Globe, Calendar } from "lucide-react";
import { hoardingAgencyProfileAPI } from "@/lib/api/PublicationProfiles/hoardingAgencyProfile";
import { API_ENDPOINTS, getAuthToken } from "@/lib/api/config";
import toast from "react-hot-toast";

export interface HoardingPublicationDetailsData {
  agencyName: string;
  establishedYear: string;
  portfolioValue: string;
  description: string;
  logo: string;
  coverageCities: string[];
  coverageStates: string[];
  gstRate: number;
  isActive: boolean;
}

interface City { id: string; name: string; }
interface State { id: string; name: string; }

interface HoardingPublicationDetailsProps {
  onSave: (details: HoardingPublicationDetailsData) => void;
  onUpdate?: (details: HoardingPublicationDetailsData) => void;
  initialData?: HoardingPublicationDetailsData;
  isInitialSetup?: boolean;
}

export function HoardingPublicationDetails({
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false,
}: HoardingPublicationDetailsProps) {
  const [formData, setFormData] = useState<HoardingPublicationDetailsData>(
    initialData || {
      agencyName: "", establishedYear: "", portfolioValue: "", description: "",
      logo: "", coverageCities: [], coverageStates: [], gstRate: 18, isActive: true,
    },
  );

  const [cities, setCities] = useState<City[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [statesLoading, setStatesLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [stateSearch, setStateSearch] = useState('');

  useEffect(() => { loadCities(); loadStates(); }, []);

  const loadCities = async () => {
    try {
      setCitiesLoading(true);
      const token = await getAuthToken();
      const response = await fetch(`${API_ENDPOINTS.locations.cities}?paginate=False`, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      let list: City[] = [];
      if (data?.data?.results && Array.isArray(data.data.results)) list = data.data.results;
      else if (data?.results && Array.isArray(data.results)) list = data.results;
      else if (Array.isArray(data?.data)) list = data.data;
      else if (Array.isArray(data)) list = data;
      setCities(list);
    } catch (error: any) {
      console.error("Failed to load cities:", error);
      setCities([]);
    } finally { setCitiesLoading(false); }
  };

  const loadStates = async () => {
    try {
      setStatesLoading(true);
      const token = await getAuthToken();
      const response = await fetch(`${API_ENDPOINTS.locations.states}?paginate=False`, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      let list: State[] = [];
      if (data?.data?.results && Array.isArray(data.data.results)) list = data.data.results;
      else if (data?.results && Array.isArray(data.results)) list = data.results;
      else if (Array.isArray(data?.data)) list = data.data;
      else if (Array.isArray(data)) list = data;
      setStates(list);
    } catch (error: any) {
      console.error("Failed to load states:", error);
      setStates([]);
    } finally { setStatesLoading(false); }
  };

  useEffect(() => {
    if (initialData) setFormData(initialData);
  }, [initialData]);

  useEffect(() => {
    if (initialData) {
      const changed = Object.keys(formData).some((key) => {
        const c = formData[key as keyof HoardingPublicationDetailsData];
        const i = initialData[key as keyof HoardingPublicationDetailsData];
        if (Array.isArray(c) && Array.isArray(i)) return JSON.stringify([...c].sort()) !== JSON.stringify([...i].sort());
        return c !== i;
      });
      setHasChanges(changed);
    }
  }, [formData, initialData]);

  useEffect(() => {
    if (onUpdate && !isInitialSetup) onUpdate(formData);
  }, [formData, onUpdate, isInitialSetup]);

  const updateField = useCallback((field: keyof HoardingPublicationDetailsData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const toggleCity = (id: string) => {
    setFormData(prev => ({
      ...prev,
      coverageCities: prev.coverageCities.includes(id)
        ? prev.coverageCities.filter(c => c !== id)
        : [...prev.coverageCities, id],
    }));
  };

  const toggleState = (id: string) => {
    setFormData(prev => ({
      ...prev,
      coverageStates: prev.coverageStates.includes(id)
        ? prev.coverageStates.filter(s => s !== id)
        : [...prev.coverageStates, id],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await hoardingAgencyProfileAPI.updatePublicationDetails({
        name: formData.agencyName, description: formData.description,
        portfolio_value: formData.portfolioValue, estd_year: formData.establishedYear,
        campaign_tax: formData.gstRate, is_active: formData.isActive,
        coverage_city: formData.coverageCities, coverage_state: formData.coverageStates,
      });
      const updatedData: HoardingPublicationDetailsData = {
        agencyName: updated.name || "", establishedYear: updated.estd_year || "",
        portfolioValue: updated.portfolio_value || "", description: updated.description || "",
        logo: updated.image || "",
        coverageCities: updated.coverage_city?.map(c => c.id) || [],
        coverageStates: updated.coverage_state?.map(s => s.id) || [],
        gstRate: typeof updated.campaign_tax === 'string' ? parseFloat(updated.campaign_tax) : (updated.campaign_tax || 18),
        isActive: updated.is_active ?? true,
      };
      setFormData(updatedData);
      onSave(updatedData);
      toast.success("Agency details saved successfully!");
      setHasChanges(false);
    } catch (error) {
      console.error("Error saving:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save");
    } finally { setIsSaving(false); }
  };

  const handleDiscard = () => { if (initialData) { setFormData(initialData); setHasChanges(false); } };

  // Input class matching newspaper PublicationDetails design
  const inputCls = "w-full h-12 px-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4880FF]/40 focus:border-[#4880FF] transition-all";

  const filteredCities = citySearch ? cities.filter(c => c.name.toLowerCase().includes(citySearch.toLowerCase())) : cities;
  const filteredStates = stateSearch ? states.filter(s => s.name.toLowerCase().includes(stateSearch.toLowerCase())) : states;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
    >
      {/* ── Header (matches newspaper PublicationDetails) ── */}
      <div className="bg-[#F0F5FF] px-8 py-6 border-b border-[#D6E4FF]">
        <div className="flex items-center gap-3 mb-1">
          <Building2 className="w-5 h-5 text-[#4880FF]" />
          <h3 className="text-lg font-semibold text-slate-900">
            {isInitialSetup ? "Setup Agency Profile" : "Agency Profile"}
          </h3>
        </div>
        <p className="text-sm text-slate-500 ml-8">
          {isInitialSetup
            ? "Fill in your hoarding agency details to complete setup"
            : "Update your agency profile information"}
        </p>
      </div>

      {/* ── Form Body ── */}
      <form onSubmit={handleSubmit} className="p-8 space-y-6">

        {/* Row 1: Agency Name & Established Year */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Agency Name</label>
            <input
              type="text" value={formData.agencyName}
              onChange={e => updateField("agencyName", e.target.value)}
              placeholder="e.g. Skyline Outdoor Media"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Established Year</label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text" value={formData.establishedYear}
                onChange={e => updateField("establishedYear", e.target.value)}
                placeholder="e.g. 1995" maxLength={4} pattern="[0-9]{0,4}"
                className={`${inputCls} pl-10`}
              />
            </div>
          </div>
        </div>

        {/* Row 2: Portfolio Value */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Portfolio Value</label>
          <input
            type="text" value={formData.portfolioValue}
            onChange={e => updateField("portfolioValue", e.target.value)}
            placeholder="e.g. ₹50 Crores"
            className={inputCls}
          />
          <p className="text-xs text-slate-400 mt-1.5">Total estimated value of your billboard inventory</p>
        </div>

        {/* Row 3: Description */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">About Agency</label>
          <textarea
            value={formData.description}
            onChange={e => updateField("description", e.target.value)}
            placeholder="Brief description of your agency, specializations, and key markets..."
            rows={4}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4880FF]/40 focus:border-[#4880FF] transition-all resize-none"
          />
        </div>

        {/* Row 4: Coverage States */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-slate-400" />
              Coverage States
              {formData.coverageStates.length > 0 && (
                <span className="text-xs bg-[#4880FF]/10 text-[#4880FF] px-2 py-0.5 rounded-full font-semibold">
                  {formData.coverageStates.length} selected
                </span>
              )}
            </div>
          </label>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/50">
              <input
                type="text" value={stateSearch} onChange={e => setStateSearch(e.target.value)}
                placeholder="Search states..." className="w-full text-sm bg-transparent outline-none placeholder:text-slate-400"
              />
            </div>
            <div className="max-h-40 overflow-y-auto p-3">
              {statesLoading ? (
                <div className="text-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto text-slate-400" />
                  <p className="text-xs text-slate-500 mt-2">Loading states...</p>
                </div>
              ) : filteredStates.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No states found</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
                  {filteredStates.map(state => (
                    <label key={state.id} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.coverageStates.includes(state.id)}
                        onChange={() => toggleState(state.id)}
                        className="w-4 h-4 text-[#4880FF] border-slate-300 rounded focus:ring-[#4880FF] focus:ring-2"
                      />
                      <span className="text-sm text-slate-700">{state.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 5: Coverage Cities */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400" />
              Coverage Cities
              {formData.coverageCities.length > 0 && (
                <span className="text-xs bg-[#4880FF]/10 text-[#4880FF] px-2 py-0.5 rounded-full font-semibold">
                  {formData.coverageCities.length} selected
                </span>
              )}
            </div>
          </label>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/50">
              <input
                type="text" value={citySearch} onChange={e => setCitySearch(e.target.value)}
                placeholder="Search cities..." className="w-full text-sm bg-transparent outline-none placeholder:text-slate-400"
              />
            </div>
            <div className="max-h-40 overflow-y-auto p-3">
              {citiesLoading ? (
                <div className="text-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto text-slate-400" />
                  <p className="text-xs text-slate-500 mt-2">Loading cities...</p>
                </div>
              ) : filteredCities.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No cities found</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
                  {filteredCities.map(city => (
                    <label key={city.id} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.coverageCities.includes(city.id)}
                        onChange={() => toggleCity(city.id)}
                        className="w-4 h-4 text-[#4880FF] border-slate-300 rounded focus:ring-[#4880FF] focus:ring-2"
                      />
                      <span className="text-sm text-slate-700">{city.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 6: Active Toggle */}
        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
          <div>
            <p className="text-sm font-medium text-slate-700">Agency Active</p>
            <p className="text-xs text-slate-400 mt-0.5">Make agency visible and accepting bookings</p>
          </div>
          <button
            type="button"
            onClick={() => updateField("isActive", !formData.isActive)}
            className={`relative w-12 h-7 rounded-full transition-colors ${formData.isActive ? 'bg-[#4880FF]' : 'bg-slate-300'}`}
          >
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${formData.isActive ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>

        {/* ── Action Buttons ── */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          {!isInitialSetup && hasChanges && (
            <button
              type="button" onClick={handleDiscard} disabled={isSaving}
              className="px-5 py-2.5 text-sm font-medium text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Discard
            </button>
          )}
          <button
            type="submit" disabled={isSaving || citiesLoading || statesLoading}
            className="px-8 py-2.5 bg-[#4880FF] hover:bg-[#386fe5] text-white text-sm font-semibold rounded-xl shadow-lg shadow-[#4880FF]/25 transition-all disabled:opacity-50 flex items-center gap-2 min-w-[160px] justify-center"
          >
            {isSaving ? (
              <><Loader2 className="w-4 h-4 animate-spin" /><span>Saving...</span></>
            ) : (
              <><Save className="w-4 h-4" /><span>{isInitialSetup ? "Complete Setup" : "Save Changes"}</span></>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}