"use client";

import { X, Plus } from "lucide-react";
import { useState } from "react";

interface CastProfile {
  id: string;
  name: string;
  type: "Cast" | "Crew";
  role: string;
  location: string;
  pincode?: string;
  about: string;
  imageUrl?: string;
}

interface CastCrewProfileOverlayProps {
  profile: CastProfile | null;
  onClose: () => void;
  onAddBudget?: (id: string) => void;
}

const TABS = ["Overview", "Filmography", "Business", "Reviews"];

export default function CastCrewProfileOverlay({
  profile,
  onClose,
  onAddBudget,
}: CastCrewProfileOverlayProps) {
  const [activeTab, setActiveTab] = useState("Overview");

  if (!profile) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-[480px] h-full bg-white shadow-2xl overflow-y-auto flex flex-col">
        {/* Profile header */}
        <div className="relative">
          <div className="h-32 bg-gradient-to-r from-gray-700 to-gray-900" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 bg-white/20 rounded-full text-white hover:bg-white/30 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="px-6 pb-4 relative">
            <div className="w-20 h-20 rounded-full border-4 border-white bg-gray-300 overflow-hidden -mt-10 mb-3">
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
                <h2 className="text-xl font-bold text-gray-900">{profile.name}</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {profile.type} · {profile.role}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  📍 {profile.location}
                  {profile.pincode && ` | ${profile.pincode}`}
                </p>
              </div>
              <div className="flex gap-2 mt-1">
                {["f", "t", "i", "in"].map((s) => (
                  <button
                    key={s}
                    className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-500 hover:bg-gray-200 cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-6 gap-4">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 text-sm font-medium border-b-2 transition cursor-pointer ${
                activeTab === tab
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 px-6 py-4">
          {activeTab === "Overview" && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">About</h4>
              <p className="text-sm text-gray-600 leading-relaxed">{profile.about}</p>
            </div>
          )}
          {activeTab !== "Overview" && (
            <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
              {activeTab} coming soon
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-gray-100 px-6 py-4 flex gap-3">
          <button
            onClick={() => onAddBudget?.(profile.id)}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold py-2.5 rounded-lg transition cursor-pointer"
          >
            Assign List
          </button>
          <button className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-50 transition cursor-pointer">
            Contact/Send Offer
          </button>
          <button className="flex items-center gap-1.5 border border-gray-200 text-gray-700 text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-gray-50 transition cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add to cart
          </button>
          <button
            onClick={onClose}
            className="border border-gray-200 text-gray-700 text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-gray-50 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
