"use client";

import { X } from "lucide-react";
import { useState } from "react";

export interface BillRate {
  id: string;
  billingType: string;
  dailyRate: number | null;
  totalProjectFee: number | null;
  durationDays: number | null;
  dailyAllowance: number | null;
}

export interface CastCrewProfile {
  id: string;
  userId: string;
  name: string;
  type: string;
  department: string;
  role: string;
  location: string;
  pincode: string;
  about: string;
  imageUrl: string;
  contactPerson: string;
  ethnicity: string;
  playingAgeMin: number | null;
  playingAgeMax: number | null;
  experienceLevel: string;
  totalExperience: number | null;
  actingLevel: { name: string; experience: string }[];
  languageSkills: { name: string; experience: string }[];
  specialSkills: Record<string, { name: string; experience: string }[]>;
  billRates: BillRate[];
}

interface Props {
  profile: CastCrewProfile | null;
  onClose: () => void;
  onAddToBudget?: (profile: CastCrewProfile, billRateId: string) => void;
}

const TABS = ["Overview", "Skills", "Rates"];

function fmt(label: string) {
  return label.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function CastCrewProfileOverlay({ profile, onClose, onAddToBudget }: Props) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [selectedRateId, setSelectedRateId] = useState<string>("");

  if (!profile) return null;

  const defaultRateId = selectedRateId || profile.billRates[0]?.id || "";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-[480px] h-full bg-white shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="relative flex-shrink-0">
          <div className="h-28 bg-gradient-to-r from-gray-700 to-gray-900" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 bg-white/20 rounded-full text-white hover:bg-white/30 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="px-6 pb-4">
            <div className="w-18 h-18 w-[72px] h-[72px] rounded-full border-4 border-white bg-gray-200 overflow-hidden -mt-9 mb-2">
              {profile.imageUrl ? (
                <img src={profile.imageUrl} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">{profile.name.charAt(0)}</span>
                </div>
              )}
            </div>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{profile.name}</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  <span className={`font-semibold ${profile.type === "Cast" ? "text-blue-500" : "text-orange-500"}`}>
                    {profile.type}
                  </span>
                  {profile.department && ` · ${profile.department}`}
                  {profile.role && profile.role !== profile.department && ` · ${profile.role}`}
                </p>
                {(profile.location || profile.pincode) && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    📍 {[profile.location, profile.pincode].filter(Boolean).join(", ")}
                  </p>
                )}
                {profile.ethnicity && (
                  <p className="text-xs text-gray-400">{profile.ethnicity}</p>
                )}
                {(profile.playingAgeMin || profile.playingAgeMax) && (
                  <p className="text-xs text-gray-400">
                    Age {profile.playingAgeMin}–{profile.playingAgeMax}
                  </p>
                )}
              </div>
              {profile.contactPerson && (
                <div className="text-right">
                  <p className="text-[10px] text-gray-400">Contact</p>
                  <p className="text-xs font-medium text-gray-700">{profile.contactPerson}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-6 gap-4 flex-shrink-0">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2.5 text-sm font-medium border-b-2 transition cursor-pointer ${
                activeTab === tab
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">

          {activeTab === "Overview" && (
            <>
              {profile.about && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">About</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{profile.about}</p>
                </div>
              )}

              {profile.totalExperience != null && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Experience</p>
                  <div className="flex items-center gap-2">
                    {profile.experienceLevel && (
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                        {fmt(profile.experienceLevel)}
                      </span>
                    )}
                    <span className="text-xs text-gray-500">{profile.totalExperience} years total</span>
                  </div>
                </div>
              )}

              {profile.actingLevel.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Acting Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.actingLevel.map((s) => (
                      <span key={s.name} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {s.name} · <span className="text-gray-400">{s.experience}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === "Skills" && (
            <>
              {profile.languageSkills.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Languages</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.languageSkills.map((l) => (
                      <span key={l.name} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {l.name} · <span className="text-gray-400">{l.experience}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Object.entries(profile.specialSkills).map(([category, skills]) => (
                <div key={category}>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{category}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s) => (
                      <span key={s.name} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {s.name} · <span className="text-gray-400">{s.experience}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {profile.languageSkills.length === 0 && Object.keys(profile.specialSkills).length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">No skills data available</p>
              )}
            </>
          )}

          {activeTab === "Rates" && (
            <>
              {profile.billRates.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No billing rates available</p>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Select Billing Rate</p>
                  {profile.billRates.map((rate) => (
                    <button
                      key={rate.id}
                      onClick={() => setSelectedRateId(rate.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition cursor-pointer ${
                        (selectedRateId || defaultRateId) === rate.id
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-700">{fmt(rate.billingType)}</span>
                        <span className="text-sm font-bold text-gray-900">
                          {rate.dailyRate != null
                            ? `₹${rate.dailyRate.toLocaleString("en-IN")} / day`
                            : rate.totalProjectFee != null
                            ? `₹${rate.totalProjectFee.toLocaleString("en-IN")} / project`
                            : "—"}
                        </span>
                      </div>
                      {rate.durationDays != null && (
                        <p className="text-xs text-gray-400 mt-0.5">{rate.durationDays} days</p>
                      )}
                      {rate.dailyAllowance != null && (
                        <p className="text-xs text-gray-400">
                          + ₹{rate.dailyAllowance.toLocaleString("en-IN")} daily allowance
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-6 py-4 flex gap-3 flex-shrink-0">
          <button
            onClick={() => onAddToBudget?.(profile, defaultRateId)}
            disabled={!defaultRateId}
            className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white text-sm font-semibold py-2.5 rounded-lg transition cursor-pointer"
          >
            Add to Budget
          </button>
          <button
            onClick={onClose}
            className="border border-gray-200 text-gray-700 text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-gray-50 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
