// "use client";
// import { useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { handleSignOut } from "@/lib/auth/signOutServerAction";
// import { useRouter } from "next/navigation";
// import {
//   Folder,
//   Briefcase,
//   MessageSquare,
//   Calendar,
//   Settings,
//   House,
//   Icon,
// } from "lucide-react";

// interface SidebarProps {
//   active?: string; // current active label
// }

// export default function Sidebar({ active = "Dashboard" }: SidebarProps) {
//   const router = useRouter();
//   const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);

//   const menuItems = [
//     { icon: House, label: "Overview", href: "/cast&crew" },
//     { icon: Folder, label: "Workspace", href: "/cast&crew/workspace" },
//     {
//       icon: Briefcase,
//       label: "Auditition & Jobs",
//       href: "/cast&crew/audition&jobs",
//     },
//     { icon: MessageSquare, label: "Messages", href: "/cast&crew/messages" },
//     {
//       icon: Calendar,
//       label: "Smart Calendar",
//       href: "/cast&crew/smart-calendar",
//     },
//     { icon: Settings, label: "Settings", href: "/cast&crew/settings" },
//   ];

//   return (
//     <aside className="fixed left-0 top-0 h-screen w-[216px] bg-white flex flex-col justify-center items-center border-r border-gray-100 z-40">
//       {/* === TOP SECTION === */}
//       <div className="flex flex-col">
//         {/* Logo */}
//         <div className="px-6 pt-6 pb-4">
//           <Image
//             src="/mainlogo.svg"
//             alt="CineArtery Logo"
//             width={140}
//             height={40}
//           />
//         </div>

//         {/* Menu */}
//         <nav className="flex-1 px-4">
//           <ul suppressHydrationWarning className="space-y-1 mb-8">
//             {menuItems.map((item) => {
//               const Icon = item.icon;
//               const isActive = item.label === active;
//               return (
//                 <Link
//                   key={item.label}
//                   href={item.href}
//                   className={`text-sm flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
//                     isActive
//                       ? "bg-blue-100 text-blue-600 font-medium"
//                       : "text-gray-700 hover:bg-blue-50"
//                   }`}
//                 >
//                   <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
//                     <Icon
//                       className="w-5 h-5"
//                       strokeWidth={isActive ? 2.5 : 2}
//                     />
//                   </div>
//                   <span className="truncate">{item.label}</span>
//                 </Link>
//               );
//             })}
//           </ul>

//           {/* Divider */}
//           {/* <hr className="border-gray-200 my-4" /> */}

//           {/* Pages */}
//         </nav>
//       </div>

//       {/* === BOTTOM CARD === */}
//       <div className="px-2 pb-2 m-3 mt-auto">
//         <div
//           className="relative rounded-2xl p-4 text-center bg-[#4D7DF9] overflow-hidden flex flex-col items-center justify-center"
//           style={{
//             backgroundImage: "url('/bg.svg')",
//             backgroundSize: "cover",
//             backgroundPosition: "center",
//           }}
//         >
//           <div className="absolute inset-0 bg-blue-500/20 rounded-2xl" />
//           <div className="relative z-10 flex flex-col items-center space-y-1">
//             <div className="bg-white/20 rounded-2xl p-3">
//               <Image
//                 src="/logo.svg"
//                 alt="CineArtery Logo"
//                 width={24}
//                 height={24}
//               />
//             </div>
//             <h2 className="text-white  font-semibold">CineArtery</h2>
//             <p className="text-blue-100 text-xs leading-tight">
//               Get access to all features on CineArtery
//             </p>
//             <button
//               onClick={() => router.push("/pricing")}
//               className="cursor-pointer mt-2 bg-white text-blue-600 px-5 py-1 rounded-xl text-sm font-semibold hover:bg-blue-50 transition"
//             >
//               Get Pro
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* === LOGOUT MODAL === */}
//       {showLogoutConfirm && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           <div
//             className="absolute inset-0 bg-black/40"
//             onClick={() => setShowLogoutConfirm(false)}
//           />
//           <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
//             <h3 className="text-lg font-semibold">Confirm Log out</h3>
//             <p className="mt-3 text-gray-600">
//               Are you sure you want to Log out?
//             </p>
//             <div className="mt-6 flex gap-3">
//               <button
//                 onClick={() => setShowLogoutConfirm(false)}
//                 className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={async () => {
//                   try {
//                     setSigningOut(true);
//                     await handleSignOut();
//                   } catch (err) {
//                     console.error("Log out failed", err);
//                     setSigningOut(false);
//                     setShowLogoutConfirm(false);
//                   }
//                 }}
//                 className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 cursor-pointer"
//                 disabled={signingOut}
//               >
//                 {signingOut ? "Signing out..." : "Log out"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </aside>
//   );
// }

// "use client";
// import { useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { handleSignOut } from "@/lib/auth/signOutServerAction";
// import {
//   Folder,
//   Briefcase,
//   MessageSquare,
//   Calendar,
//   Settings,
//   House,
// } from "lucide-react";

// export default function Sidebar() {
//   const pathname = usePathname();
//   const router = useRouter();
//   const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);

//   const menuItems = [
//     { icon: House, label: "Overview", href: "/cast&crew" },
//     { icon: Folder, label: "Workspace", href: "/cast&crew/workspace" },
//     {
//       icon: Briefcase,
//       label: "Audition & Jobs",
//       href: "/cast&crew/audition&jobs",
//     },
//     { icon: MessageSquare, label: "Messages", href: "/cast&crew/messages" },
//     {
//       icon: Calendar,
//       label: "Smart Calendar",
//       href: "/cast&crew/smart-calendar",
//     },
//     { icon: Settings, label: "Settings", href: "/cast&crew/settings" },
//   ];

//   const isActive = (href: string) => {
//     return pathname === href || pathname.startsWith(href + "/");
//   };

//   return (
//     <aside className="fixed left-0 top-0 h-screen w-[216px] bg-white flex flex-col justify-center items-center border-r border-gray-100 z-40">
//       {/* === TOP SECTION === */}
//       <div className="flex flex-col">
//         {/* Logo */}
//         <div className="px-6 pt-6 pb-4">
//           <Image
//             src="/mainlogo.svg"
//             alt="CineArtery Logo"
//             width={140}
//             height={40}
//           />
//         </div>

//         {/* Menu */}
//         <nav className="flex-1 px-4">
//           <ul suppressHydrationWarning className="space-y-1 mb-8">
//             {menuItems.map((item) => {
//               const Icon = item.icon;
//               const active = isActive(item.href);
//               return (
//                 <Link
//                   key={item.label}
//                   href={item.href}
//                   className={`text-sm flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-all duration-200 group ${
//                     active
//                       ? "bg-gradient-to-r from-blue-100 to-blue-50 text-blue-600 font-medium shadow-lg border border-blue-200 ring-2 ring-blue-100/50"
//                       : "text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md"
//                   }`}
//                 >
//                   <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center transition-transform duration-200">
//                     <Icon
//                       className={`w-5 h-5 transition-all duration-200 ${
//                         active ? "stroke-[2.5]" : "stroke-2"
//                       }`}
//                     />
//                   </div>
//                   <span className="truncate font-medium">{item.label}</span>
//                   {active && (
//                     <div className="ml-auto w-1 h-6 bg-blue-500 rounded-full animate-pulse" />
//                   )}
//                 </Link>
//               );
//             })}
//           </ul>
//         </nav>
//       </div>

//       {/* === BOTTOM CARD === */}
//       <div className="px-2 pb-2 m-3 mt-auto">
//         <div
//           className="relative rounded-2xl p-4 text-center bg-[#4D7DF9] overflow-hidden flex flex-col items-center justify-center"
//           style={{
//             backgroundImage: "url('/bg.svg')",
//             backgroundSize: "cover",
//             backgroundPosition: "center",
//           }}
//         >
//           <div className="absolute inset-0 bg-blue-500/20 rounded-2xl" />
//           <div className="relative z-10 flex flex-col items-center space-y-1">
//             <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3">
//               <Image
//                 src="/logo.svg"
//                 alt="CineArtery Logo"
//                 width={24}
//                 height={24}
//               />
//             </div>
//             <h2 className="text-white font-semibold">CineArtery</h2>
//             <p className="text-blue-100 text-xs leading-tight">
//               Get access to all features on CineArtery
//             </p>
//             <button
//               onClick={() => router.push("/pricing")}
//               className="cursor-pointer mt-2 bg-white text-blue-600 px-5 py-1 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
//             >
//               Get Pro
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* === LOGOUT MODAL === */}
//       {showLogoutConfirm && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/40 backdrop-blur-sm"
//             onClick={() => setShowLogoutConfirm(false)}
//           />
//           <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100 animate-in slide-in-from-bottom-4 duration-200">
//             <h3 className="text-lg font-semibold text-gray-900 mb-2">
//               Confirm Log out
//             </h3>
//             <p className="mt-3 text-gray-600 text-sm">
//               Are you sure you want to log out? You'll need to sign in again to
//               access your account.
//             </p>
//             <div className="mt-6 flex gap-3">
//               <button
//                 onClick={() => setShowLogoutConfirm(false)}
//                 className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200 font-medium text-gray-700 shadow-sm hover:shadow-md"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={async () => {
//                   try {
//                     setSigningOut(true);
//                     await handleSignOut();
//                   } catch (err) {
//                     console.error("Log out failed", err);
//                   } finally {
//                     setSigningOut(false);
//                     setShowLogoutConfirm(false);
//                   }
//                 }}
//                 disabled={signingOut}
//                 className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl cursor-pointer font-medium shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//               >
//                 {signingOut && (
//                   <svg
//                     className="animate-spin -ml-1 h-4 w-4 text-white"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     />
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     />
//                   </svg>
//                 )}
//                 {signingOut ? "Signing out..." : "Log out"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </aside>
//   );
// }

// "use client";
// import { useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { handleSignOut } from "@/lib/auth/signOutServerAction";
// import {
//   Folder,
//   Briefcase,
//   MessageSquare,
//   Calendar,
//   Settings,
//   House,
// } from "lucide-react";

// export default function Sidebar() {
//   const pathname = usePathname();
//   const router = useRouter();
//   const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);

//   const menuItems = [
//     { icon: House, label: "Overview", href: "/cast&crew" },
//     { icon: Folder, label: "Workspace", href: "/cast&crew/workspace" },
//     {
//       icon: Briefcase,
//       label: "Audition & Jobs",
//       href: "/cast&crew/audition&jobs",
//     },
//     { icon: MessageSquare, label: "Messages", href: "/cast&crew/messages" },
//     {
//       icon: Calendar,
//       label: "Smart Calendar",
//       href: "/cast&crew/smart-calendar",
//     },
//     { icon: Settings, label: "Settings", href: "/cast&crew/settings" },
//   ];

//   // FIXED: More precise active route matching
//   const isActive = (href: string) => {
//     // Exact match or exact child match (no deeper nesting)
//     if (pathname === href) return true;

//     // For parent routes, only match if no deeper route exists
//     if (href === "/cast&crew" && pathname === "/cast&crew") return true;

//     // Match exact first-level child routes only (not grandchildren)
//     const basePath = href.replace(/\/[^\/]*$/, ""); // Get parent path
//     const segmentAfterBase = pathname.replace(basePath, "").split("/")[1];
//     return segmentAfterBase === href.split("/").pop();
//   };

//   // ALTERNATIVE SIMPLER VERSION (Recommended):
//   const isActiveSimple = (href: string) => {
//     const pathnameSegments = pathname.split("/").filter(Boolean);
//     const hrefSegments = href.split("/").filter(Boolean);

//     // Only highlight if paths match exactly or href is exact parent of pathname
//     if (pathname === href) return true;
//     if (hrefSegments.length === 2 && pathname.startsWith(href)) return true;

//     return false;
//   };

//   return (
//     <aside className="fixed left-0 top-0 h-screen w-[216px] bg-white flex flex-col justify-center items-center border-r border-gray-100 z-40">
//       {/* === TOP SECTION === */}
//       <div className="flex flex-col">
//         <div className="px-6 pt-6 pb-4">
//           <Image
//             src="/mainlogo.svg"
//             alt="CineArtery Logo"
//             width={140}
//             height={40}
//           />
//         </div>

//         <nav className="flex-1 px-4">
//           <ul suppressHydrationWarning className="space-y-1 mb-8">
//             {menuItems.map((item) => {
//               const Icon = item.icon;
//               const active = isActiveSimple(item.href); // Use fixed logic
//               return (
//                 <Link
//                   key={item.label}
//                   href={item.href}
//                   className={`text-sm flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-all duration-200 group ${
//                     active
//                       ? "bg-gradient-to-r from-blue-100 to-blue-50 text-blue-600 font-medium shadow-lg border border-blue-200 ring-2 ring-blue-100/50"
//                       : "text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md"
//                   }`}
//                 >
//                   <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center transition-transform duration-200">
//                     <Icon
//                       className={`w-5 h-5 transition-all duration-200 ${
//                         active ? "stroke-[2.5]" : "stroke-2"
//                       }`}
//                     />
//                   </div>
//                   <span className="truncate font-medium">{item.label}</span>
//                   {active && (
//                     <div className="ml-auto w-1 h-6 bg-blue-500 rounded-full animate-pulse" />
//                   )}
//                 </Link>
//               );
//             })}
//           </ul>
//         </nav>
//       </div>

//       {/* BOTTOM CARD & LOGOUT MODAL - unchanged from previous version */}
//       {/* ... rest remains exactly the same ... */}

//       <div className="px-2 pb-2 m-3 mt-auto">
//         <div
//           className="relative rounded-2xl p-4 text-center bg-[#4D7DF9] overflow-hidden flex flex-col items-center justify-center"
//           style={{
//             backgroundImage: "url('/bg.svg')",
//             backgroundSize: "cover",
//             backgroundPosition: "center",
//           }}
//         >
//           <div className="absolute inset-0 bg-blue-500/20 rounded-2xl" />
//           <div className="relative z-10 flex flex-col items-center space-y-1">
//             <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3">
//               <Image
//                 src="/logo.svg"
//                 alt="CineArtery Logo"
//                 width={24}
//                 height={24}
//               />
//             </div>
//             <h2 className="text-white font-semibold">CineArtery</h2>
//             <p className="text-blue-100 text-xs leading-tight">
//               Get access to all features on CineArtery
//             </p>
//             <button
//               onClick={() => router.push("/pricing")}
//               className="cursor-pointer mt-2 bg-white text-blue-600 px-5 py-1 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
//             >
//               Get Pro
//             </button>
//           </div>
//         </div>
//       </div>

//       {showLogoutConfirm && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/40 backdrop-blur-sm"
//             onClick={() => setShowLogoutConfirm(false)}
//           />
//           <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100 animate-in slide-in-from-bottom-4 duration-200">
//             <h3 className="text-lg font-semibold text-gray-900 mb-2">
//               Confirm Log out
//             </h3>
//             <p className="mt-3 text-gray-600 text-sm">
//               Are you sure you want to log out? You'll need to sign in again to
//               access your account.
//             </p>
//             <div className="mt-6 flex gap-3">
//               <button
//                 onClick={() => setShowLogoutConfirm(false)}
//                 className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200 font-medium text-gray-700 shadow-sm hover:shadow-md"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={async () => {
//                   try {
//                     setSigningOut(true);
//                     await handleSignOut();
//                   } catch (err) {
//                     console.error("Log out failed", err);
//                   } finally {
//                     setSigningOut(false);
//                     setShowLogoutConfirm(false);
//                   }
//                 }}
//                 disabled={signingOut}
//                 className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl cursor-pointer font-medium shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//               >
//                 {signingOut ? "Signing out..." : "Log out"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </aside>
//   );
// }
"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { handleSignOut } from "@/lib/auth/signOutServerAction";
import {
  Folder,
  Briefcase,
  MessageSquare,
  Calendar,
  Settings,
  House,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const menuItems = [
    { icon: House, label: "Overview", href: "/cast&crew" },
    { icon: Folder, label: "Workspace", href: "/cast&crew/workspace" },
    {
      icon: Briefcase,
      label: "Audition & Jobs",
      href: "/cast&crew/audition&jobs",
    },
    { icon: MessageSquare, label: "Messages", href: "/cast&crew/messages" },
    {
      icon: Calendar,
      label: "Smart Calendar",
      href: "/cast&crew/smart-calendar",
    },
    { icon: Settings, label: "Settings", href: "/cast&crew/settings" },
  ];

  // Simple active matching like first example
  const isActive = (href: string) => pathname === href;

  return (
    <aside className="fixed left-0 top-0 h-screen w-[216px] bg-white flex flex-col justify-center items-center border-r border-gray-100 z-40">
      {/* === TOP SECTION === */}
      <div className="flex flex-col">
        <div className="px-6 pt-6 pb-4">
          <Image
            src="/mainlogo.svg"
            alt="CineArtery Logo"
            width={140}
            height={40}
          />
        </div>

        <nav className="flex-1 px-4">
          <ul className="space-y-1 mb-8">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
                    active
                      ? "bg-blue-100 text-blue-600 font-medium"
                      : "text-gray-700 hover:bg-blue-50"
                  }`}
                >
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                    <Icon
                      className={`w-5 h-5 ${
                        active ? "opacity-100" : "opacity-70"
                      } transition-transform`}
                    />
                  </div>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </ul>
        </nav>
      </div>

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
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3">
              <Image
                src="/logo.svg"
                alt="CineArtery Logo"
                width={24}
                height={24}
              />
            </div>
            <h2 className="text-white font-semibold">CineArtery</h2>
            <p className="text-blue-100 text-xs leading-tight">
              Get access to all features on CineArtery
            </p>
            <button
              onClick={() => router.push("/pricing")}
              className="cursor-pointer mt-2 bg-white text-blue-600 px-5 py-1 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Get Pro
            </button>
          </div>
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowLogoutConfirm(false)}
          />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100 animate-in slide-in-from-bottom-4 duration-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Confirm Log out
            </h3>
            <p className="mt-3 text-gray-600 text-sm">
              Are you sure you want to log out? You'll need to sign in again to
              access your account.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200 font-medium text-gray-700 shadow-sm hover:shadow-md"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    setSigningOut(true);
                    await handleSignOut();
                  } catch (err) {
                    console.error("Log out failed", err);
                  } finally {
                    setSigningOut(false);
                    setShowLogoutConfirm(false);
                  }
                }}
                disabled={signingOut}
                className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl cursor-pointer font-medium shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
