"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { signOutAndReset } from "@/lib/auth/signOutClient";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import CastCrewSidebar from "@/components/layout/sidebars/CastCrewSidebar";
import { AgencySidebar } from "@/components/workspace/layout/AgencySidebar";
import { producerPlansAPI } from "@/lib/api/produderPlan";
import { useEffect } from "react";

interface SidebarProps {
  active?: string; // current active label
}

export default function Sidebar({ active = "Dashboard" }: SidebarProps) {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [trialInfo, setTrialInfo] = useState<{ inTrial: boolean; daysLeft: number }>({
    inTrial: false,
    daysLeft: 0,
  });

  useEffect(() => {
    const checkTrial = async () => {
      try {
        const response = await producerPlansAPI.getUserProfile();
        const profile = response?.data ?? response;
        // Sidebar trial widget — same TRIAL_ACTIVE-only semantics as the
        // topbar badge. Legacy `in_trial_period` fields are a fallback.
        const sub = profile?.subscription;
        const status: string | undefined = profile?.status ?? sub?.status;
        const inTrial =
          status === "TRIAL_ACTIVE" ||
          status === "TRIAL ACTIVE" ||
          profile?.in_trial_period ||
          profile?.in_trail_period ||
          sub?.in_trial_period ||
          sub?.in_trail_period ||
          false;

        const daysLeft =
          profile?.subscription?.trial_days_left ||
          profile?.trial_days_left ||
          0;

        setTrialInfo({ inTrial: !!inTrial, daysLeft });
      } catch (error) {
        console.error("Failed to fetch trial info in sidebar:", error);
      }
    };
    if (sessionStatus !== "authenticated") return;
    checkTrial();
  }, [sessionStatus]);

  const role = session?.user?.role || "";
  const normalizedRole = role.toLowerCase();

  if (normalizedRole.includes("cast") || normalizedRole.includes("crew")) {
    return <CastCrewSidebar />;
  }

  if (normalizedRole.includes("rental") || normalizedRole.includes("marketing")) {
    return <AgencySidebar />;
  }

  const menuItems = [
    { icon: "/icons/home.svg", label: "Dashboard", href: "/" },
    { icon: "/icons/cinema.svg", label: "Projects", href: "/movies" },
    // { icon: "/icons/shop.svg", label: "Seller", href: "/seller" },
    // { icon: "/icons/finance.svg", label: "Finance", href: "/finance" },
    // { icon: "/icons/agreement.svg", label: "Agreements", href: "/agreements" },
    // { icon: "/icons/copyrights.svg", label: "Copyrights", href: "/copyrights" },
  ];

  const pages = [
    // { icon: "/icons/price.svg", label: "Pricing" },
    { icon: "/icons/cal.svg", label: "Calendar" },
    // Contacts hidden for now - re-enable later.
    // { icon: "/icons/contact.svg", label: "Contacts" },
    { icon: "/icons/settings.svg", label: "Settings" },
    // { icon: "/icons/logout.svg", label: "Logout" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-[216px] bg-white flex flex-col border-r border-gray-100 z-40 overflow-x-hidden overflow-y-auto">
      {/* === TOP SECTION === */}
      <div className="flex flex-col w-full">
        {/* Logo — height matches topbar (56px), bottom border aligns with topbar's bottom border */}
        <div className="h-14 px-5 flex items-center border-b border-gray-100">
          <Image
            src="/mainlogo.svg"
            alt="CineArtery Logo"
            width={140}
            height={40}
          />
        </div>

        {/* Menu */}
        <nav className="flex-1 px-3 pt-3">
          <ul suppressHydrationWarning className="space-y-0.5 mb-3">
            {menuItems.map((item) => {
              const isActive = item.label === active;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${isActive
                      ? "bg-blue-100 text-blue-600 font-medium"
                      : "text-gray-700 hover:bg-blue-50"
                    }`}
                >
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                    <Image
                      src={item.icon}
                      alt={item.label}
                      width={20}
                      height={20}
                      className={`${isActive ? "opacity-100" : "opacity-70"} transition-transform`}
                    />
                  </div>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </ul>

          {/* Divider */}
          <hr className="border-gray-200 my-2" />

          {/* Pages */}
          <div>
            <h4 className="text-xs font-semibold mb-1 text-gray-500 uppercase tracking-wide px-2">
              Pages
            </h4>
            <ul suppressHydrationWarning className="space-y-0.5">
              {pages.map((item) => {
                const isActive = item.label === active;

                if (item.label === "Logout") {
                  return (
                    <button
                      key={item.label}
                      onClick={() => setShowLogoutConfirm(true)}
                      className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${isActive
                          ? "bg-blue-100 text-blue-600 font-medium"
                          : "text-gray-700 hover:bg-blue-50"
                        }`}
                    >
                      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={20}
                          height={20}
                          className={`${isActive ? "opacity-100" : "opacity-70"} transition-transform`}
                        />
                      </div>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                }

                return (
                  <Link
                    href={`/${item.label.toLowerCase()}`}
                    key={item.label}
                    className={`text-sm flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${isActive
                        ? "bg-blue-100 text-blue-600 font-medium"
                        : "text-gray-700 hover:bg-blue-50"
                      }`}
                  >
                    <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                      <Image
                        src={item.icon}
                        alt={item.label}
                        width={20}
                        height={20}
                        className={`${isActive ? "opacity-100" : "opacity-70"} transition-transform`}
                      />
                    </div>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </ul>
          </div>
        </nav>
      </div>

      {/* === BOTTOM CARD - Hide for Producers/Admins === */}
      {/* {normalizedRole !== "producer" && normalizedRole !== "admin" && (
        <div className="px-2 pb-2 m-3 mt-auto">
          <div
            className="relative rounded-2xl p-4 text-center bg-[#4D7DF9] overflow-hidden flex flex-col items-center justify-center"
            style={{
              backgroundImage: "url('/bg.svg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 bg-blue-500/20 rounded-2xl" />
            <div className="relative z-10 flex flex-col items-center space-y-1">
              <div className="bg-white/20 rounded-2xl p-3">
                <Image
                  src="/logo.svg"
                  alt="CineArtery Logo"
                  width={24}
                  height={24}
                />
              </div>
              <h2 className="text-white  font-semibold">CineArtery</h2>
              <p className="text-blue-100 text-xs leading-tight">
                {trialInfo.inTrial 
                  ? `Trial ends on ${(() => {
                      const date = new Date();
                      date.setDate(date.getDate() + trialInfo.daysLeft);
                      return date.toLocaleDateString("en-IN", { day: 'numeric', month: 'short' });
                    })()}` 
                  : "Get access to all features on CineArtery"}
              </p>
              <button
                onClick={() => router.push("/movies/producer-subscribe")}
                className="cursor-pointer mt-2 bg-white text-blue-600 px-5 py-1 rounded-xl text-sm font-semibold hover:bg-blue-50 transition"
              >
                {trialInfo.inTrial ? "Subscribe" : "Get Pro"}
              </button>
            </div>
          </div>
        </div>
      )} */}

      {/* === LOGOUT MODAL === */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowLogoutConfirm(false)}
          />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-semibold">Confirm Log out</h3>
            <p className="mt-3 text-gray-600">
              Are you sure you want to Log out?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    setSigningOut(true);
                    await signOutAndReset();
                  } catch (err) {
                    console.error("Log out failed", err);
                    setSigningOut(false);
                    setShowLogoutConfirm(false);
                  }
                }}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 cursor-pointer"
                disabled={signingOut}
              >
                {signingOut ? "Signing out..." : "Log out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
