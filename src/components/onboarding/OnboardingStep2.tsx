"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { OnboardingStepHeader } from "./OnboardingStepHeader";
import { OnboardingDropdown } from "./OnboardingDropdown";
import { OnboardingSelectionItem } from "./OnboardingSelectionItem";
import { cn } from "@/lib/utils";

interface Option {
  id: string;
  name: string;
  is_other?: boolean;
}

interface Service {
  id: string;
  name: string;
  description: string;
}

interface OnboardingStep2Props {
  category: {
    name: string;
    shortName: string;
    isCastCrew: boolean;
    detailed_description: string;
  };
  // Cast & Crew specific
  departments: Option[];
  selectedDepartmentId: string | null;
  isDeptOpen: boolean;
  onToggleDept: () => void;
  onSelectDept: (dept: Option) => void;
  
  roles: Option[];
  selectedRoleIds: string[];
  isRoleOpen: boolean;
  onToggleRole: () => void;
  onSelectRole: (role: Option) => void;
  
  showOtherInput: boolean;
  otherValue: string;
  onOtherChange: (val: string) => void;
  
  // Selection specific
  services: Service[];
  selectedServiceIds: string[];
  onToggleService: (id: string) => void;
  
  isLoading?: boolean;
  canConfirm: boolean;
  onConfirm: () => void;
  
  variants: any;
  containerStagger?: any;
  itemFadeUp?: any;
}

export const OnboardingStep2 = ({
  category,
  departments,
  selectedDepartmentId,
  isDeptOpen,
  onToggleDept,
  onSelectDept,
  roles,
  selectedRoleIds,
  isRoleOpen,
  onToggleRole,
  onSelectRole,
  showOtherInput,
  otherValue,
  onOtherChange,
  services,
  selectedServiceIds,
  onToggleService,
  isLoading,
  canConfirm,
  onConfirm,
  variants,
  containerStagger,
  itemFadeUp,
}: OnboardingStep2Props) => {
  return (
    <motion.div
      key="step2"
      custom={1}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="flex-1 flex flex-col overflow-auto py-10 sm:py-12 md:py-16 px-4 sm:px-6 md:px-12 bg-white items-center justify-center"
    >
      <div className="w-full max-w-3xl xl:max-w-4xl mx-auto flex flex-col items-center justify-center flex-1">
        <OnboardingStepHeader
          title={
            <>
              {category.isCastCrew ? "Department" : category.shortName}{" "}
              <span className="text-zinc-300">
                {category.isCastCrew
                  ? "& Sector/Role"
                  : category.shortName === "Production"
                    ? "Type"
                    : category.shortName === "Rentals"
                      ? "Services"
                      : category.shortName === "Marketing"
                        ? "Platform"
                        : "Services"}
              </span>
            </>
          }
          subtitle={category.detailed_description}
        />

        {isLoading && (
          <div className="flex items-center gap-3 py-12">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-zinc-900" />
            <span className="text-zinc-400 text-sm tracking-widest uppercase">Loading...</span>
          </div>
        )}

        {!isLoading && category.isCastCrew && (
          <div className="flex flex-col w-full flex-1 mb-24 sm:mb-32">
            <div className="flex flex-col gap-10 w-full mt-4 sm:mt-6">
              <OnboardingDropdown
                label="Department"
                subtitle="Select your working department"
                options={departments}
                selectedIds={selectedDepartmentId ? [selectedDepartmentId] : []}
                isOpen={isDeptOpen}
                onToggle={onToggleDept}
                onSelect={onSelectDept}
                placeholder="Select Department"
              />

              <OnboardingDropdown
                label="Role / Sector"
                subtitle="Choose the sector you primarily work in"
                options={roles}
                selectedIds={selectedRoleIds}
                isOpen={isRoleOpen}
                onToggle={onToggleRole}
                onSelect={(role) => {
                  onSelectRole(role);
                }}
                disabled={!selectedDepartmentId}
                placeholder="Select Role"
                isMultiSelect={true}
              />

              <AnimatePresence>
                {showOtherInput && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2 sm:pt-4 pb-2">
                       <input
                        type="text"
                        value={otherValue}
                        onChange={(e) => onOtherChange(e.target.value)}
                        placeholder="Type your role precisely — e.g. Assistant Director"
                        className="w-full bg-transparent border-0 border-b-2 border-zinc-950 px-0 py-2 sm:py-3 text-xl sm:text-2xl md:text-3xl font-semibold text-zinc-900 placeholder:text-zinc-200 outline-none"
                        autoFocus
                      />
                      <p className="text-sm text-zinc-400 font-light mt-2 uppercase tracking-tight text-[11px]">
                        Specify your specialized role in the industry
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        {!isLoading && !category.isCastCrew && (
          <div className="flex flex-col w-full flex-1 mb-24 sm:mb-32">
            <motion.div
              variants={containerStagger}
              initial="hidden"
              animate="show"
              className="flex flex-col w-full gap-3 sm:gap-0 mt-4 sm:mt-6"
            >
              {services.map((service) => (
                <OnboardingSelectionItem
                  key={service.id}
                  name={service.name}
                  description={service.description}
                  isSelected={selectedServiceIds.includes(service.id)}
                  onClick={() => onToggleService(service.id)}
                  variants={itemFadeUp}
                  variant="circle"
                />
              ))}
            </motion.div>
          </div>
        )}

        {/* Fixed Confirm Button (shown only when canConfirm) */}
        <motion.div
          animate={{
            opacity: canConfirm ? 1 : 0,
            y: canConfirm ? 0 : 20,
            pointerEvents: canConfirm ? "auto" : "none",
          }}
          className="fixed bottom-6 sm:bottom-8 md:bottom-12 left-0 right-0 z-[60] px-4 sm:px-6 flex justify-center"
        >
          <button
            onClick={onConfirm}
            className="h-12 sm:h-14 px-8 sm:px-10 bg-blue-600 text-white rounded-full flex items-center gap-3 hover:bg-blue-700 hover:gap-5 transition-all duration-300 active:scale-95 group shadow-lg shadow-blue-600/25 w-full sm:w-auto justify-center"
          >
            <span className="font-black uppercase tracking-[0.25em] text-[14px] sm:text-[16px]">Confirm</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};
