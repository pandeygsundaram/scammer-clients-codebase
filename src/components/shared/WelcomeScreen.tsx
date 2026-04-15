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
      <div className="bg-white rounded-xl border-[0.3px] border-[#B9B9B9]/40 lg:px-10 lg:min-h-[60vh] pt-10">
        <div className="flex flex-col lg:flex-row  flex-wrap items-center justify-between gap-8">
          {/* Left Content */}
          <div className="flex-1 max-w-xl">
            <div className="flex gap-4 flex-col items-start">
              {mainIcon && (
                <div className="bg-indigo-50 rounded-full lg:p-3 p-2.5">
                  {mainIcon}
                </div>
              )}
              <b className="text-[#4880FF] font-semibold tracking-wide lg:text-xl text-lg">{badgeText}</b>
              <div className="pt-1.5">
                <h3 className="text-lg md:text-xl font-medium text-[#202224]">{title}</h3>
                <p className="text-xs md:text-sm  text-[#202224]/70 font-light lg:mt-1.5 mt-1 max-w-sm leading-normal">
                  {description}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:gap-4 gap-3 lg:mt-8 mt-6">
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
          <div className="flex-shrink-0 flex mx-auto  justify-center items-center">
            <div className="relative lg:w-[550px] lg:h-[400px] w-[350px] h-[250px]">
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
        <div className="lg:my-16 my-10 flex flex-wrap justify-center gap-y-10 gap-x-4 sm:gap-x-8 lg:gap-x-12">
          {features.map((feature) => (
            <div key={feature.id} className="flex flex-col items-center text-center group hover:transform hover:-translate-y-1 transition-all duration-300 w-full sm:w-[calc(50%-2rem)] lg:w-[21%]">
              <div className="bg-[#EFF1FE] rounded-full p-4 mb-4 group-hover:bg-indigo-100 transition-colors">
                {typeof feature.icon === "string" ? (
                  <Image src={feature.icon} alt={feature.title} width={44} height={44} className="opacity-80 group-hover:opacity-100 transition-opacity" />
                ) : (
                  <div className="lg:w-10 lg:h-10 w-8 h-8 flex items-center justify-center text-blue-500 group-hover:text-blue-600 transition-colors">
                    {feature.icon}
                  </div>
                )}
              </div>
              <h4 className="font-semibold lg:text-lg text-base text-[#202224]">{feature.title}</h4>
              <p className="text-xs lg:text-sm px-2 text-center text-[#202224]/70 font-light mt-0.5 ">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
