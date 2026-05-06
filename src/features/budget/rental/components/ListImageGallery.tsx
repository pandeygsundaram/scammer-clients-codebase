"use client";

import { useState } from "react";
import { ImageWithFallback } from "./ImageWithFallback";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ListImageGallery({ item }: { item: any }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Use dummy images if only one image is available
  const images = item.images || [
    item.image,
    "https://images.unsplash.com/photo-1599240210946-1da523cce535?auto=format&fit=crop&q=80&w=2000",
    "https://images.unsplash.com/photo-1574375927938-d5a98e8efe85?auto=format&fit=crop&q=80&w=2069",
  ];

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="relative w-full md:w-[200px] shrink-0 aspect-video md:aspect-[2/1] overflow-hidden bg-zinc-100 border-b md:border-b-0 md:border-r border-zinc-100 group/gallery">
      <div
        className="flex h-full w-full transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}
      >
        {images.map((img: string, idx: number) => (
          <div key={idx} className="w-full h-full shrink-0 relative">
            <ImageWithFallback
              src={img}
              alt={`${item.title} - Image ${idx + 1}`}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
        ))}
      </div>

      {/* Navigation Controls (Visible on Hover) */}
      <button
        onClick={prevImage}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/90 hover:bg-white text-zinc-900 flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-opacity z-10 shadow-sm"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={nextImage}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/90 hover:bg-white text-zinc-900 flex items-center justify-center opacity-0 group-hover/gallery:opacity-100 transition-opacity z-10 shadow-sm"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 z-10">
        {images.map((_: any, idx: number) => (
          <div
            key={idx}
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 shadow-sm ${idx === currentImageIndex ? "bg-white" : "bg-white/50"}`}
          />
        ))}
      </div>

      <div className="absolute inset-0 ring-1 ring-inset ring-black/5 pointer-events-none z-10" />

      {/* Badges */}
      {item.featured && (
        <div className="absolute top-3 left-3 bg-black/90 text-white px-2 py-1 rounded-[4px] text-[10px] uppercase font-bold tracking-wider shadow-sm font-poppins md:hidden z-10">
          Featured
        </div>
      )}
      <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-zinc-900 px-2 py-1 rounded-[4px] text-[10px] uppercase font-bold tracking-widest shadow-sm font-poppins md:hidden z-10">
        {item.subType}
      </div>
    </div>
  );
}
