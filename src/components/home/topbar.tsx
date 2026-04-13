"use client";
import { IoSearchOutline, IoNotificationsOutline } from "react-icons/io5";
import { FaUserCircle } from "react-icons/fa";
import { useState, useRef, useEffect } from "react";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { useRouter } from "next/navigation";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import { producerPlansAPI } from "@/lib/api/produderPlan";
import { useSession } from "next-auth/react";

interface TopbarProps {
  user?: any;
  name?: string | null;
}

export default function Topbar({ user, name }: TopbarProps) {
  const { name: displayName, role } = useResolvedUser(name ?? undefined);
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const [trialInfo, setTrialInfo] = useState<{ inTrial: boolean; daysLeft: number }>({
    inTrial: false,
    daysLeft: 0,
  });

  const { setProfile } = useCastCrewStore();

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    const checkTrial = async () => {
      try {
        const response = await producerPlansAPI.getUserProfile();
        const profile = response?.data;
        const inTrial =
          profile?.in_trial_period ||
          profile?.in_trail_period ||
          profile?.subscription?.in_trial_period ||
          profile?.subscription?.in_trail_period ||
          false;

        const daysLeft =
          profile?.subscription?.trial_days_left ||
          profile?.trial_days_left ||
          0;

        setTrialInfo({ inTrial: !!inTrial, daysLeft });
      } catch (error) {
        console.error("Failed to fetch trial info in topbar:", error);
      }
    };
    if (session) checkTrial();
  }, [session]);

  const displayRole = role || "User";

  return (
    <header className="flex justify-between items-center px-6 h-[70px] bg-white border-b border-gray-100">
      {/* Search */}
      <div className="flex items-center gap-3 w-1/3 px-3 h-10 rounded-lg bg-gray-50 border border-gray-100">
        <IoSearchOutline className="text-gray-500 text-lg" />
        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent outline-none w-full text-sm"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-6">
        {/* Trial Status Badge - Only for Producers */}
        {trialInfo.inTrial && (
          <div className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-orange-50 border border-orange-100 rounded-full">
            <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">
              Trial
            </span>
            <div className="h-3 w-px bg-orange-200" />
            <span className="text-xs font-semibold text-orange-900">
              {trialInfo.daysLeft} days left
            </span>
            {/* <button 
              onClick={() => router.push("/movies/producer-subscribe")}
              className="ml-1 text-[10px] font-bold text-orange-600 hover:text-orange-700 underline uppercase tracking-tight"
            >
              Upgrade
            </button> */}
          </div>
        )}

        <button className="cursor-pointer bg-blue-100 p-2.5 rounded-full hover:bg-blue-200 transition relative">
          <img src="/chat.svg" alt="chat" className="h-4 w-4" />
        </button>
        <button className="relative cursor-pointer hover:bg-gray-200 p-2.5 rounded-full transition bg-gray-100">
          <IoNotificationsOutline className="text-xl text-gray-600" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full border border-white"></span>
        </button>

        <div className="relative" ref={wrapperRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="cursor-pointer flex items-center gap-3 p-1 rounded-lg hover:bg-gray-50 transition"
            aria-expanded={open}
          >
            <FaUserCircle className="text-2xl text-gray-700" />
            <div className="text-left">
              <p className="font-semibold text-sm text-gray-900">{displayName}</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">{displayRole}</p>
            </div>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden py-1">
              <button
                className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                onClick={() => {
                  router.push("/settings");
                  setOpen(false);
                }}
              >
                <img src="/icons/settings.svg" alt="" className="h-4 w-4 opacity-70" />
                <span className="text-sm font-medium text-gray-700">Settings</span>
              </button>
              <button
                className="w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                onClick={async () => {
                  try {
                    await handleSignOut();
                    setProfile(null);
                    router.push("/auth/login");
                  } catch (err) {
                    console.error("Sign out failed", err);
                  }
                }}
              >
                <img src="/icons/logout.svg" alt="" className="h-4 w-4" />
                <span className="text-sm font-semibold">Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

