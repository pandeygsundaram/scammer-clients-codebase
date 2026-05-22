"use client";
import { type ReactNode, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Clock } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { producerPlansAPI } from "@/lib/api/produderPlan";
import { useSession } from "next-auth/react";
import { useAuditionStore } from "@/store/useAuditionStore";
import { TopbarRightControls } from "./TopbarRightControls";

/**
 * Producer movie/project routes. The project header (V2 badge + movie name)
 * is rendered persistently for these so it stays consistent across every movie
 * menu and never re-mounts (no flicker) when switching between them.
 */
function isMovieContext(pathname: string): boolean {
  return (
    pathname.startsWith("/script/") ||
    pathname.startsWith("/breakdown/") ||
    pathname.startsWith("/audition") ||
    pathname.startsWith("/budget") ||
    pathname.startsWith("/schedule") ||
    pathname.startsWith("/censor/")
  );
}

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

interface TopbarProps {
  user?: any;
  name?: string | null;
  /**
   * Optional content rendered on the LEFT side of the header.
   * Pages can inject page-specific context (project name + tabs, V2 badge, etc.).
   * Example: a script page passes <ScriptTabs ... /> here.
   */
  leftSlot?: ReactNode;
  /**
   * Optional content rendered on the RIGHT side, BEFORE the standardized
   * controls (FAQ/Msg/Notif/Profile/Logout). Use for context-specific actions
   * like a Cart button. Trial badge already lives here when applicable.
   */
  rightSlot?: ReactNode;
}

export default function Topbar({
  user,
  name,
  leftSlot,
  rightSlot,
}: TopbarProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { selectedMovie } = useAuditionStore();
  // Movie can be stored either flat ({ title }) or nested ({ movie: { title } })
  // depending on which payload set it — match the resolution used elsewhere.
  const projectName =
    (selectedMovie as any)?.movie?.title || (selectedMovie as any)?.title;
  const showProject = isMovieContext(pathname) && !!projectName;
  const [trialInfo, setTrialInfo] = useState<{
    inTrial: boolean;
    daysLeft: number;
  }>({ inTrial: false, daysLeft: 0 });
  const [showTrialModal, setShowTrialModal] = useState(false);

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

  return (
    <header className="sticky top-0 z-30 flex justify-between items-center px-6 h-14 bg-white border-b border-gray-100">
      {/* LEFT — persistent project header (V2 + movie name) + page-injected
          content. The header is rendered here (not in each page's slot) so it
          stays consistent across every movie menu and does NOT re-mount when
          switching menus — only the page-specific slot content swaps. */}
      <div className="flex items-center gap-3 min-w-0">
        {showProject && (
          <>
            <span className="bg-blue-50 text-blue-500 text-xs font-semibold px-2.5 py-1 rounded-full">
              V2
            </span>
            <span className="text-gray-900 font-semibold text-sm truncate max-w-[200px]">
              {projectName}
            </span>
            <div className="h-5 w-px bg-gray-300" />
          </>
        )}
        {leftSlot}
      </div>

      {/* RIGHT — trial badge + page extras + standardized controls */}
      <div className="flex items-center gap-2">
        {/* Trial Status Badge — only for producers in trial */}
        {trialInfo.inTrial && (
          <>
            <button
              onClick={() => setShowTrialModal(true)}
              className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-orange-50 border border-orange-100 rounded-full hover:bg-orange-100 transition-colors cursor-pointer mr-1"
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
                      Your premium producer trial expires in{" "}
                      {trialInfo.daysLeft} days. Upgrade now to avoid losing
                      access to exclusive features.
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
                        <span className="transition-transform duration-300 group-hover:translate-x-1">
                          →
                        </span>
                      </span>
                    </button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </>
        )}

        {rightSlot}

        <TopbarRightControls fallbackName={name ?? undefined} />
      </div>
    </header>
  );
}
