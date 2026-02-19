"use client";

import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import { setActiveTab } from "@/components/cast-crew/redux/castCrewSlice";
import Alljobs from "./Alljobs";
import MyApplications from "./MyApplications";
// import InterestCard from "./InterestCard";
import IntrestedInYou from "./IntrestedInYou";

export default function Auditionjobs() {
  const dispatch = useAppDispatch();
  const { activeTab } = useAppSelector((state) => state.castCrew);

  return (
    <div className="w-full mx-auto space-y-4 font-sans text-zinc-900">
      {/* Header & Title */}
      <div className="flex items-center justify-between bg-white border border-zinc-200 rounded-xl px-8 py-6 shadow-sm">
        <div>
          <h1
            className="text-3xl font-bold text-zinc-900 tracking-tight mb-1"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Auditions & Jobs
          </h1>
          <div
            className="flex items-center gap-3 mt-2"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Live
            </div>
            <p className="text-zinc-500 text-[15px] font-medium">
              Browse <span className="text-zinc-900 font-bold">10 roles</span>{" "}
              across{" "}
              <span className="text-zinc-900 font-bold">5 productions</span>
            </p>
          </div>
        </div>
      </div>
      {/* Main Tabs */}
      <div className="w-full grid grid-flow-col px-1.5 col-span-3 bg-white border items-center border-zinc-200 rounded-md h-auto flex-wrap gap-1 mb-4">
        <button
          onClick={() => dispatch(setActiveTab("all-jobs"))}
          className={`px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "all-jobs"
              ? "border-b-2 border-black text-black"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          All Jobs
        </button>

        <button
          onClick={() => dispatch(setActiveTab("interested"))}
          className={`px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "interested"
              ? "border-b-2 border-black text-black"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Interested in You
        </button>

        <button
          onClick={() => dispatch(setActiveTab("applications"))}
          className={`px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "applications"
              ? "border-b-2 border-black text-black"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          My Applications
        </button>
      </div>

      {activeTab === "all-jobs" && <Alljobs />}
      {activeTab === "interested" && <IntrestedInYou />}
      {activeTab === "applications" && <MyApplications />}
    </div>
  );
}
