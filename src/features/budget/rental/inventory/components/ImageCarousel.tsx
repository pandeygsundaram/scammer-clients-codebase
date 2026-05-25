"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";
import { cn } from "@/lib/utils";

export function ImageCarousel({
  images,
  alt,
  featured,
  className,
}: {
  images: string[];
  alt: string;
  featured?: boolean;
  className?: string;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToImage = (e: React.MouseEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex(index);
  };

  const hasMultiple = images.length > 1;

  console.log(images, "ii");

  return (
    <div
      className={cn(
        "relative w-full h-full overflow-hidden group/carousel",
        className,
      )}
    >
      <div
        className="flex w-full h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {images.map((img, idx) => (
          <div key={idx} className="w-full h-full shrink-0">
            <ImageWithFallback
              src={img}
              alt={`${alt} - image ${idx + 1}`}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/carousel:scale-105"
            />
          </div>
        ))}
      </div>

      {hasMultiple && (
        <>
          {/* Click Zones */}
          <div className="absolute inset-0 flex z-10">
            <div
              className="flex-1 cursor-pointer flex items-center justify-start p-2 opacity-0 group-hover/carousel:opacity-100 transition-opacity"
              onClick={prevImage}
            >
              <div className="w-7 h-7 rounded-full bg-white/80 text-black flex items-center justify-center hover:bg-white shadow-sm transition-transform hover:scale-110">
                <ChevronLeft className="w-4 h-4" />
              </div>
            </div>
            <div
              className="flex-1 cursor-pointer flex items-center justify-end p-2 opacity-0 group-hover/carousel:opacity-100 transition-opacity"
              onClick={nextImage}
            >
              <div className="w-7 h-7 rounded-full bg-white/80 text-black flex items-center justify-center hover:bg-white shadow-sm transition-transform hover:scale-110">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 z-20 pointer-events-none">
            {images.map((_, idx) => (
              <div
                key={idx}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-all shadow-sm",
                  currentIndex === idx ? "bg-white scale-110" : "bg-white/50",
                )}
              />
            ))}
          </div>
        </>
      )}

      {featured && (
        <div className="absolute top-2 left-2 bg-black/80 text-white px-2 py-1 rounded-lg text-[10px] uppercase font-bold tracking-wider shadow-sm z-20 pointer-events-none">
          Featured
        </div>
      )}

      {/* Subtle inner ring to prevent white images from bleeding */}
      <div className="absolute inset-0 ring-1 ring-inset ring-black/5 pointer-events-none z-20" />
    </div>
  );
}
