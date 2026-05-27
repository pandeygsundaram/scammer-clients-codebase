"use client";
import { IoSearchOutline, IoNotificationsOutline } from "react-icons/io5";
import { FaUserCircle } from "react-icons/fa";
import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Clock, ShoppingCart } from "lucide-react";

function CountdownTimer({ daysLeft }: { daysLeft: number }) {
  const [timeLeft, setTimeLeft] = useState(() => {
    const target = new Date();
    target.setHours(23, 59, 59, 999);
    target.setDate(target.getDate() + Math.max(0, daysLeft - 1));
    return Math.max(0, target.getTime() - Date.now());
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1000) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const d = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
  const h = Math.floor((timeLeft / (1000 * 60 * 60)) % 24);
  const m = Math.floor((timeLeft / 1000 / 60) % 60);
  const s = Math.floor((timeLeft / 1000) % 60);

  return (
    <div className="flex gap-4 items-center justify-center p-6 bg-gradient-to-br from-orange-50/50 to-orange-100/30 rounded-2xl border border-orange-100">
      {[
        { label: "Days", value: d },
        { label: "Hours", value: h },
        { label: "Minutes", value: m },
        { label: "Seconds", value: s },
      ].map((item, idx) => (
        <div key={idx} className="flex flex-col items-center">
          <div className="w-16 h-16 flex items-center justify-center bg-white border border-orange-200/50 rounded-xl shadow-[0_4px_20px_-4px_rgba(251,146,60,0.15)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-orange-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-orange-600 to-orange-800 z-10 font-mono">
              {item.value.toString().padStart(2, "0")}
            </span>
          </div>
          <span className="text-[10px] font-bold text-orange-600/70 mt-3 uppercase tracking-widest">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { useRouter } from "next/navigation";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import { producerPlansAPI } from "@/lib/api/produderPlan";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/useCartStore";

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
  const [showTrialModal, setShowTrialModal] = useState(false);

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

  const { cartCount, refreshCart } = useCartStore();

  useEffect(() => {
    if (session) refreshCart();
  }, [session, refreshCart]);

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
      <div className="flex items-center gap-4">
        {/* Trial Status Badge - Only for Producers */}
        {trialInfo.inTrial && (
          <>
            <button
              onClick={() => setShowTrialModal(true)}
              className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-orange-50 border border-orange-100 rounded-full hover:bg-orange-100 transition-colors cursor-pointer"
            >
              <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">
                Trial
              </span>
              <div className="h-3 w-px bg-orange-200" />
              <span className="text-xs font-semibold text-orange-900">
                {trialInfo.daysLeft} days left
              </span>
            </button>
            <Dialog open={showTrialModal} onOpenChange={setShowTrialModal}>
              <DialogContent className="max-w-[420px] p-0 overflow-hidden border-none shadow-2xl rounded-3xl bg-white">
                <div className="relative p-8">
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-orange-50/50 to-white -z-10" />
                  
                  <DialogHeader className="mb-6 space-y-3">
                    <DialogTitle className="flex justify-center mb-1">
                      <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center shadow-inner">
                        <Clock className="w-7 h-7 text-orange-600" />
                      </div>
                    </DialogTitle>
                    <div className="text-2xl font-bold text-center text-gray-900 tracking-tight">
                      Trial Ends Soon
                    </div>
                    <DialogDescription className="text-center text-gray-500 text-sm max-w-[280px] mx-auto leading-relaxed">
                      Your premium producer trial expires in {trialInfo.daysLeft} days. Upgrade now to avoid losing access to exclusive features.
                    </DialogDescription>
                  </DialogHeader>

                  <CountdownTimer daysLeft={trialInfo.daysLeft} />

                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={() => {
                        setShowTrialModal(false);
                        router.push("/subscription/upgrade");
                      }}
                      className="w-full relative overflow-hidden group bg-gradient-to-r from-orange-600 to-orange-500 text-white font-semibold py-3.5 px-6 rounded-xl shadow-[0_8px_20px_-6px_rgba(234,88,12,0.4)] hover:shadow-[0_12px_24px_-8px_rgba(234,88,12,0.6)] transition-all duration-300"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-2">
                        Upgrade Subscription
                        <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                      </span>
                    </button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </>
        )}

        {/* Cart Button */}
        <button
          onClick={() => router.push("/cart")}
          className="relative flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 cursor-pointer group"
        >
          <ShoppingCart className="w-4 h-4 transition-transform group-hover:scale-110" />
          <span className="hidden sm:inline">Cart</span>
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-in zoom-in duration-300">
              {cartCount}
            </span>
          )}
        </button>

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

