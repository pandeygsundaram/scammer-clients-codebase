"use client";

import React, { useState, useEffect, useCallback } from "react";
import { CheckCircle2 } from "lucide-react";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";

export interface CarouselSlide {
  src: string;
  alt: string;
}

export interface CarouselStat {
  label: string;
  value: number;
  suffix?: string;
}

export interface CarouselStudio {
  name: string;
  color: string;
  style?: "normal" | "italic";
  tracking?: string;
}

export interface AuthCarouselProps {
  slides: CarouselSlide[];
  stats?: CarouselStat[];
  studios?: CarouselStudio[];
  interval?: number;
  platforms?: {
    name: string;
    rating: string;
    logo: React.ReactNode;
  }[];
}

export const AuthCarousel = ({
  slides,
  stats = [],
  studios = [],
  interval = 5000,
  platforms = [],
}: AuthCarouselProps) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [manualOverride, setManualOverride] = useState(false);

  useEffect(() => {
    if (manualOverride) {
      const resumeTimer = setTimeout(() => setManualOverride(false), interval);
      return () => clearTimeout(resumeTimer);
    }
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, interval);
    return () => clearInterval(timer);
  }, [manualOverride, interval, slides.length]);

  const handleSlideClick = useCallback((index: number) => {
    setActiveSlide(index);
    setManualOverride(true);
  }, []);

  return (
    <div className="hidden lg:flex w-[58%] relative h-full min-h-screen">
      <div className="absolute inset-3 rounded-[28px] overflow-hidden">
        {/* Slides */}
        {slides.map((slide, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-[1400ms] ease-out"
            style={{
              opacity: i === activeSlide ? 1 : 0,
              transform: i === activeSlide ? "scale(1.02)" : "scale(1.08)",
              transition:
                "opacity 1.4s cubic-bezier(0.22, 1, 0.36, 1), transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <ImageWithFallback
              src={slide.src}
              alt={slide.alt}
              className="w-full h-full object-cover"
            />
          </div>
        ))}

        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-zinc-950/20" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/25 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-[55%] bg-gradient-to-t from-zinc-950 to-transparent" />

        {/* Noise overlay */}
        <div
          className="absolute inset-0 pointer-events-none z-10 opacity-[0.04] mix-blend-soft-light"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundSize: "256px 256px",
          }}
        />

        {/* Slide Indicators / Dots */}
        <div className="absolute right-0 top-0 bottom-0 w-6 z-30 flex flex-col items-center justify-center gap-[10px] pointer-events-none">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={`top-${i}`}
              className="w-[7px] h-[7px] rounded-full bg-white/30 shrink-0"
            />
          ))}
          {slides.map((_, i) => (
            <button
              key={`slide-${i}`}
              type="button"
              onClick={() => handleSlideClick(i)}
              className="shrink-0 rounded-full pointer-events-auto cursor-pointer border-0 outline-none p-0 transition-all duration-300 hover:scale-[1.4]"
              style={{
                width: i === activeSlide ? 12 : 7,
                height: i === activeSlide ? 12 : 7,
                backgroundColor:
                  i === activeSlide ? "#3b82f6" : "rgba(255,255,255,0.35)",
                boxShadow:
                  i === activeSlide
                    ? "0 0 12px rgba(59,130,246,0.6)"
                    : "0 0 0px transparent",
              }}
            />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={`bot-${i}`}
              className="w-[7px] h-[7px] rounded-full bg-white/30 shrink-0"
            />
          ))}
        </div>

        {/* Bottom Content Area */}
        <div
          className="absolute bottom-0 left-0 right-6 p-8 pb-10 z-20"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          {/* Main Heading & Intro */}
          <div
            className="mb-8"
            style={{
              animation:
                "ca-fade-in-up-lg 0.8s 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
            }}
          >
            <div className="flex items-center gap-2.5 mb-5">
              <div className="h-[2px] w-10 bg-blue-500 rounded-full" />
              <span
                className="text-blue-400 text-[11px] uppercase tracking-[0.25em]"
                style={{ fontWeight: 600 }}
              >
                Film Production Platform
              </span>
            </div>
            <h1
              className="text-[44px] xl:text-[52px] text-white tracking-[-0.02em] mb-4"
              style={{ fontWeight: 800, lineHeight: 1.05 }}
            >
              From script to screen,
              <br />
              manage your entire
              <br />
              <span className="text-white">film production.</span>
            </h1>
            <p
              className="text-white/70 text-[13px] max-w-lg leading-relaxed"
              style={{ fontWeight: 600 }}
            >
              One unified ecosystem — connecting production houses, cast & crew,
              and rental vendors to streamline every stage of filmmaking.
            </p>
          </div>

          {/* Statistics */}
          {stats.length > 0 && (
            <div
              className="flex flex-wrap gap-2.5 mb-4"
              style={{ animation: "ca-fade-in 0.5s 0.8s both" }}
            >
              {stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className="bg-white/10 backdrop-blur-xl rounded-2xl px-5 py-4 border border-white/20 shadow-lg shadow-black/10"
                  style={{
                    animation: `ca-scale-in 0.5s ${
                      1.0 + i * 0.12
                    }s cubic-bezier(0.22, 1, 0.36, 1) both`,
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="w-1 h-7 rounded-full bg-blue-500" />
                    <span
                      className="text-white text-[26px] tracking-[-0.03em]"
                      style={{ fontWeight: 800 }}
                    >
                      <AnimatedCounter target={stat.value} duration={2} />
                      <span
                        className="text-blue-300/50"
                        style={{ fontWeight: 600 }}
                      >
                        {stat.suffix}
                      </span>
                    </span>
                  </div>
                  <span
                    className="text-[11px] text-white/60 uppercase tracking-wider"
                    style={{ fontWeight: 700 }}
                  >
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Studio Marquee */}
          {studios.length > 0 && (
            <div
              className="mb-8 overflow-hidden rounded-2xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-lg shadow-black/5 py-4"
              style={{ animation: "ca-fade-in 0.5s 1.1s both" }}
            >
              <div
                className="relative overflow-hidden"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent, black 15%, black 85%, transparent)",
                  maskImage:
                    "linear-gradient(to right, transparent, black 15%, black 85%, transparent)",
                }}
              >
                <div
                  className="flex items-center gap-10 whitespace-nowrap"
                  style={{ animation: "ca-marquee 30s linear infinite" }}
                >
                  {[...Array(2)].flatMap((_, setIdx) =>
                    studios.map((studio, i) => (
                      <span
                        key={`${setIdx}-${i}`}
                        className="shrink-0 text-[14px] opacity-70 hover:opacity-100 transition-opacity"
                        style={{
                          fontWeight: 700,
                          color: studio.color,
                          fontStyle: (studio.style as any) || "normal",
                          letterSpacing: studio.tracking || "-0.01em",
                        }}
                      >
                        {studio.name}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Platform Info */}
          {platforms.length > 0 && (
            <div
              className="pt-5 border-t border-white/20"
              style={{ animation: "ca-fade-in 0.6s 1.4s both" }}
            >
              <div className="flex items-center gap-0">
                {platforms.map((platform, i, arr) => (
                  <React.Fragment key={platform.name}>
                    <div
                      className="flex items-center"
                      style={{
                        animation: `ca-fade-in-up 0.4s ${
                          1.5 + i * 0.08
                        }s cubic-bezier(0.22, 1, 0.36, 1) both`,
                      }}
                    >
                      <div className="flex items-center gap-2 px-3 py-1">
                        {platform.logo}
                        <span
                          className="text-white/80 text-[11px]"
                          style={{ fontWeight: 500 }}
                        >
                          {platform.name}
                        </span>
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 12 12"
                          fill="none"
                        >
                          <path
                            d="M6 1l1.545 3.13L11 4.635 8.5 7.07l.59 3.43L6 8.885 2.91 10.5l.59-3.43L1 4.635l3.455-.505L6 1z"
                            fill="#fbbf24"
                          />
                        </svg>
                        <span
                          className="text-white text-[11px]"
                          style={{ fontWeight: 700 }}
                        >
                          {platform.rating}
                        </span>
                      </div>
                    </div>
                    {i < arr.length - 1 && (
                      <div className="w-px h-3.5 bg-white/40" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
