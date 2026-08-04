"use client";

import { FileText, Users } from "lucide-react";

interface Props {
  onOpenBudget: () => void;
  onOpenTalent: () => void;
}

export default function ImportCastCrewActions({
  onOpenBudget,
  onOpenTalent,
}: Props) {
  return (
    <div className="mt-[1.12rem] flex flex-col items-start self-stretch border-t border-gray-200 pt-4">
      <div className="mb-1 w-full text-center">
        <p
          className="mb-1 text-center text-[0.875rem] font-extrabold uppercase leading-[1.3125rem] tracking-[0.04375rem] text-[#6A7282]"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          Import Cast & Crew Members
        </p>
        <p
          className="text-center text-[0.75rem] font-medium leading-[1rem] text-[#99A1AF]"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Select a source to populate your schedule with cast and crew details.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={onOpenBudget}
          className="h-20 w-full bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3 shadow-md hover:border-gray-400 hover:shadow-lg transition-all group text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#4880FF] group-hover:bg-[#4880FF] group-hover:text-white transition-colors">
            <FileText className="w-[18px] h-[18px]" />
          </div>
          <div>
            <p className="text-[14px] font-[900] text-gray-900 uppercase tracking-wide">
              Approved Budget List
            </p>
            <p className="text-[12px] font-medium text-gray-500">
              Import cast from approved budget
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenTalent}
          className="h-20 w-full bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3 shadow-md hover:border-gray-400 hover:shadow-lg transition-all group text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#4880FF] group-hover:bg-[#4880FF] group-hover:text-white transition-colors">
            <Users className="w-[18px] h-[18px]" />
          </div>
          <div>
            <p className="text-[14px] font-[900] text-gray-900 uppercase tracking-wide">
              Talent Database
            </p>
            <p className="text-[12px] font-medium text-gray-500">
              Add cast from talent database
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}
