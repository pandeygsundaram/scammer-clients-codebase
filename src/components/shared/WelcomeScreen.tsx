"use client";

import React from "react";
import Image from "next/image";
import { IconType } from "react-icons";
import { PrimaryWelcomeButton, SecondaryWelcomeButton } from "../ui/WelcomeButtons";

interface Feature {
  id: string;
  title: string;
  desc: string;
  icon: string | React.ReactNode;
}

interface WelcomeButton {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  variant?: "primary" | "secondary";
}

interface WelcomeScreenProps {
  mainIcon?: React.ReactNode;
  badgeText: string;
  title: string;
  description: string;
  primaryButton: WelcomeButton;
  secondaryButton: WelcomeButton;
  illustrationSrc: string;
  features: Feature[];
}

export default function WelcomeScreen({
  mainIcon,
  badgeText,
  title,
  description,
  primaryButton,
  secondaryButton,
  illustrationSrc,
  features,
}: WelcomeScreenProps) {
  return (
    <div className="p-0 min-h-[90vh]">
      <div className="bg-white rounded-xl border-[0.3px] border-[#B9B9B9]/40 px-10 min-h-[60vh] pt-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* Left Content */}
          <div className="flex-1 max-w-xl">
            <div className="flex gap-4 flex-col items-start">
              {mainIcon && (
                <div className="bg-indigo-50 rounded-full p-3">
                  {mainIcon}
                </div>
              )}
              <b className="text-[#4880FF] font-semibold tracking-wide text-xl">{badgeText}</b>
              <div className="pt-1.5">
                <h3 className="text-lg md:text-xl font-medium text-[#202224]">{title}</h3>
                <p className="text-xs md:text-sm  text-[#202224]/70 font-light mt-1.5 max-w-sm leading-normal">
                  {description}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <PrimaryWelcomeButton
                label={primaryButton.label}
                onClick={primaryButton.onClick}
                icon={primaryButton.icon}
              />
              <SecondaryWelcomeButton
                label={secondaryButton.label}
                onClick={secondaryButton.onClick}
                icon={secondaryButton.icon}
              />
            </div>
          </div>

          {/* Right Illustration */}
          <div className="hidden xl:block flex-shrink-0">
            <div className="relative w-[550px] h-[400px]">
              <Image
                src={illustrationSrc}
                alt="Welcome illustration"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="my-16 flex flex-row  gap-6 justify-center">
          {features.map((feature) => (
            <div key={feature.id} className="flex  flex-col items-center text-center group  hover:transform hover:-translate-y-1 transition-all duration-300">
              <div className="bg-[#EFF1FE] rounded-full p-4 mb-4 group-hover:bg-indigo-100 transition-colors">
                {typeof feature.icon === "string" ? (
                  <Image src={feature.icon} alt={feature.title} width={44} height={44} className="opacity-80 group-hover:opacity-100 transition-opacity" />
                ) : (
                  <div className="w-10 h-10 flex items-center justify-center text-blue-500 group-hover:text-blue-600 transition-colors">
                    {feature.icon}
                  </div>
                )}
              </div>
              <h4 className="font-semibold text-lg text-[#202224]">{feature.title}</h4>
              <p className="text-sm px-8 text-center text-[#202224]/70 font-light mt-0.5 ">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
