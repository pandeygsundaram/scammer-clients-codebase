"use client";

import { OnboardingSelectionItem } from "./OnboardingSelectionItem";

export interface OnboardingServiceCardProps {
  id: string;
  name: string;
  description: string;
  isSelected: boolean;
  onClick: () => void;
}

export function OnboardingServiceCard({
  id: _id,
  name,
  description,
  isSelected,
  onClick,
}: OnboardingServiceCardProps) {
  return (
    <OnboardingSelectionItem
      name={name}
      description={description}
      isSelected={isSelected}
      onClick={onClick}
    />
  );
}
