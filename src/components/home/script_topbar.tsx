"use client";

import { IoNotificationsOutline } from "react-icons/io5";
import { FaUserCircle } from "react-icons/fa";
import { useSearchParams } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import { useRouter } from "next/navigation";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useCartStore } from "@/store/useCartStore";
import { ShoppingCart } from "lucide-react";

interface TopbarProps {
  name?: string;
  user?: any;
  projectName?: string;
  pageName?: string;
  movieId?: string;
  scriptId?: string;

  // ✅ NEW (optional, non-breaking)
  mode?: "script" | "audition";
  auditionTab?: "create" | "all" | "pipeline" | "talent" | "collaboration";
  hideTabs?: boolean;
}

type AuditionTopbarTab =
  | "dashboard"
  | "projectsetup"
  | "create"
  | "all"
  | "pipeline"
  | "talent"
  | "collaboration";

export default function ScriptTopbar({
  name,
  user,
  projectName,
  pageName,
  movieId,
  scriptId,
  mode = "script",
  auditionTab,
  hideTabs = false,
}: TopbarProps) {
  const [open, setOpen] = useState(false);
  const { name: displayName } = useResolvedUser(name);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const { selectedMovie } = useAuditionStore();

  const { cartCount, refreshCart } = useCartStore();

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const searchParams = useSearchParams();

  const urlAuditionTab = searchParams.get("tab") as
    | "all"
    | "create"
    | "projectsetup"
    | "pipeline"
    | "talent"
    | "collaboration"
    | null;

  const activeAuditionTab: AuditionTopbarTab =
    mode !== "audition"
      ? "dashboard"
      : urlAuditionTab
        ? urlAuditionTab
        : "dashboard";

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

  const isActive = (label?: string) => !!pageName && pageName === label;

  // inside ScriptTopbar component

  const setAuditionTab = (tab: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.push(`?${params.toString()}`);
  };

  return (
    <header className="flex justify-between items-center px-6 h-[70px] bg-white">
      {/* LEFT */}
      <div className="flex items-center gap-3 px-3 h-10 rounded-lg">
        <div className="text-black font-semibold  tracking-wider text-base">
          {(mode === "audition" && selectedMovie?.title) || projectName || "Untitled Script"}
        </div>

        <div className="h-6 w-px bg-gray-200" />

        <div className="flex items-center gap-2">
          {/* ================= SCRIPT MODE (DEFAULT) ================= */}
          {mode === "script" && !hideTabs && (
            <>
              <Tab
                label="Screenwrite"
                icon="/script/write.svg"
                active={isActive("Screenwrite")}
                onClick={() =>
                  scriptId && router.push(`/script/${scriptId}/write`)
                }
              />

              <Tab
                label="Docs"
                icon="/icons/finance.svg"
                active={isActive("Docs")}
              />

              <Tab
                label="Censor Script"
                icon="/icons/finance.svg"
                active={isActive("Censor Script")}
                onClick={() => movieId && router.push(`/censor/${movieId}`)}
              />
            </>
          )}
          {mode === "audition" && !hideTabs && (
            <>
              <Tab
                label="Create"
                active={activeAuditionTab === "create"}
                onClick={() => setAuditionTab("create")}
              />
              <Tab
                label="Setup"
                active={activeAuditionTab === "projectsetup"}
                onClick={() => setAuditionTab("projectsetup")}
              />

              <Tab
                label="Auditions"
                active={activeAuditionTab === "all"}
                onClick={() => setAuditionTab("all")}
              />

              <Tab
                label="Pipeline"
                active={activeAuditionTab === "pipeline"}
                onClick={() => setAuditionTab("pipeline")}
              />

              <Tab
                label="Talent"
                active={activeAuditionTab === "talent"}
                onClick={() => setAuditionTab("talent")}
              />

              <Tab
                label="Collab"
                active={activeAuditionTab === "collaboration"}
                onClick={() => setAuditionTab("collaboration")}
              />
            </>
          )}
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-4">
        <button className="cursor-pointer bg-blue-100 p-3 rounded-full hover:bg-gray-100 transition">
          <img src="/chat.svg" alt="chat" className="h-4 w-4" />
        </button>

        <button className="relative p-2 rounded-full bg-gray-100 hover:bg-gray-200">
          <IoNotificationsOutline className="text-2xl text-gray-600" />
          <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full" />
        </button>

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

        <div className="relative" ref={wrapperRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50"
          >
            <FaUserCircle className="text-2xl text-gray-700" />
            <div>
              <p className="font-medium text-sm">{displayName}</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg z-50">
              <button
                className="w-full px-4 py-3 text-left hover:bg-gray-50"
                onClick={() => {
                  router.push("/settings");
                  setOpen(false);
                }}
              >
                Settings
              </button>

              <button
                className="w-full px-4 py-3 text-left text-red-600 hover:bg-gray-50"
                onClick={async () => {
                  await handleSignOut();
                  router.push("/auth/login");
                }}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/* ================= TAB COMPONENT ================= */

function Tab({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative group flex items-center gap-2 px-3 py-1 rounded-md cursor-pointer
             text-gray-700 hover:bg-gray-50 transition ${
               active
                 ? "text-blue-600 bg-blue-100"
                 : "text-gray-700 hover:bg-gray-50"
             }`}
    >
      {icon && <img src={icon} alt={label} className="w-4 h-4" />}

      <span className="relative text-sm font-medium">
        {label}

        {/* Hover underline */}
        <span
          className="pointer-events-none absolute left-0 -bottom-0.5 h-[2px] w-full
                 origin-left scale-x-0 rounded-full bg-blue-500
                 transition-transform duration-300 ease-out
                 group-hover:scale-x-100"
        />
      </span>
    </button>
  );
}
