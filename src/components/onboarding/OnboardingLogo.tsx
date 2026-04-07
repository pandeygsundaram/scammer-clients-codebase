"use client";

import React from "react";
import { useRouter } from "next/navigation";

interface OnboardingLogoProps {
  logoSrc: string;
}

export const OnboardingLogo = ({ logoSrc }: OnboardingLogoProps) => {
  const router = useRouter();

  return (
    <div className="fixed top-6 sm:top-8 left-6 sm:left-10 z-50">
      <img
        src={logoSrc}
        alt="CineArtery"
        className="h-10 sm:h-12 w-auto object-contain cursor-pointer"
        onClick={() => router.push("/")}
      />
    </div>
  );
};
