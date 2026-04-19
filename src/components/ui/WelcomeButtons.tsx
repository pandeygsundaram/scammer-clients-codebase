"use client";

import React from "react";

interface WelcomeButtonProps {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
}

export function PrimaryWelcomeButton({ label, onClick, icon }: WelcomeButtonProps) {
  return (
    <button
      onClick={onClick}
      className="bg-blue-500 text-white px-4  py-0.5 lg:rounded-xl rounded-lg flex items-center justify-between gap-1 hover:bg-blue-400 cursor-pointer transition-all duration-200 group "
    >
      <span className="lg:text-base text-sm font-semibold">{label}</span>
      <div className="m-1 rounded-xl lg:w-10 lg:h-10 w-8 h-8 flex items-center justify-center text-lg font-bold transition-colors">
        <span className="-mt-0.5 text-white">
          {icon}
        </span>
      </div>
    </button>
  );
}

export function SecondaryWelcomeButton({ label, onClick, icon }: WelcomeButtonProps) {
  return (
    <button
      onClick={onClick}
      className="bg-indigo-50 px-4   py-0.5 lg:rounded-xl rounded-lg flex items-center justify-between gap-1 hover:bg-indigo-100 cursor-pointer transition-all duration-200 group "
    >
      <span className="lg:text-base text-sm font-semibold text-blue-500">{label}</span>
      <div className="m-1 rounded-xl lg:w-10 lg:h-10 w-8 h-8 flex items-center justify-center text-lg font-bold transition-colors">
        <span className="-mt-0.5 text-blue-500">
          {icon}
        </span>
      </div>
    </button>
  );
}
