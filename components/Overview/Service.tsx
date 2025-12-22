import { useState } from "react";

// Example icon map import
import { Mic, Music, Sliders, Layers } from "lucide-react";

const iconMap:any = {
  mic: Mic,
  music: Music,
  sliders: Sliders,
  layers: Layers
};

// Example services data
const servicesData = [
  { service: "Voice & Dialogue", icon: "mic" },
  { service: "Sound Design", icon: "music" },
  { service: "Mix", icon: "sliders" },
  { service: "Full Suite", icon: "layers" },
];

export default function Service({selectedService, setSelectedService}:{selectedService:any, setSelectedService:Function}) {

  return (
    <div>
      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-3">
        Select Service
      </label>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {servicesData.map((service, idx) => {
          const Icon = iconMap[service.icon];
          const isSelected = selectedService === idx;

          return (
            <div
              key={idx}
              onClick={() => setSelectedService(idx)}
              className={`px-3 py-2 border-2 rounded-lg text-xs font-medium cursor-pointer transition-colors
                ${isSelected ? "border-gray-900 bg-gray-100 text-black" : "border-gray-100 text-gray-400 hover:border-black hover:bg-gray-50"}`}
            >
              <div className="flex flex-col items-center justify-center gap-2">
                <Icon className={`w-5 h-5 ${selectedService ? "text-black" : "text-gray-400"}`} />
                <div className="text-center">{service.service}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
