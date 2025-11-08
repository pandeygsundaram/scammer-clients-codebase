"use client";
import { IoSearchOutline, IoNotificationsOutline } from "react-icons/io5";
import { FaUserCircle } from 'react-icons/fa';
import { useState, useRef, useEffect } from 'react';
import { handleSignOut } from '@/lib/auth/signOutServerAction';
import { useRouter } from 'next/navigation';

interface TopbarProps {
  name?: string;
  projectName?: string;
}

export default function ScriptTopbar({ name = "Sam", projectName }: TopbarProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <header className="flex justify-between items-center px-6 py-4 bg-white">
      {/* Left: project title and tabs */}
      <div className="flex items-center gap-4">
        <div className="text-black font-semibold">{projectName || "Untitled Script"}</div>

        <div className="h-6 w-px bg-gray-200" />

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-1 rounded-md cursor-pointer">
            <img src="/m2.svg" alt="screenwrite" className="w-4 h-4" />
            <span className="text-sm font-medium">Screenwrite</span>
          </button>

          <button className="flex items-center gap-2 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-50 cursor-pointer">
            <img src="/icons/finance.svg" alt="docs" className="w-4 h-4" />
            <span className="text-sm">Docs</span>
          </button>

          <button className="flex items-center gap-2 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-50 cursor-pointer">
            <img src="/icons/finance.svg" alt="censor" className="w-4 h-4" />
            <span className="text-sm">Censor Script</span>
          </button>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-6">
        <button className="cursor-pointer bg-blue-100 p-3 rounded-full hover:bg-gray-100 transition relative">
          <img src="/chat.svg" alt="chat" className="h-4 w-4" />
        </button>
        <button className="relative cursor-pointer hover:bg-gray-200 p-2 rounded-full transition bg-gray-100">
          <IoNotificationsOutline className="text-2xl text-gray-600" />
          <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
        </button>

        <div className="relative " ref={wrapperRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="cursor-pointer flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition"
            aria-expanded={open}
          >
            <FaUserCircle className="text-2xl text-gray-700" />
            <div className="text-left">
              <p className="font-medium text-sm">{name}</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
              <button
                className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3"
                onClick={() => {
                  router.push('/settings');
                  setOpen(false);
                }}
              >
                <img src="/icons/settings.svg" alt="Settings" className="inline-block align-middle h-5 w-5 flex-shrink-0" />
                <span className="align-middle leading-none text-gray-800">Settings</span>
              </button>
              <button
                className="w-full text-left px-4 py-3 text-red-600 hover:bg-gray-50 flex items-center gap-3"
                onClick={async () => {
                  try {
                    await handleSignOut();
                    router.push('/auth/login');
                  } catch (err) {
                    console.error('Sign out failed', err);
                  }
                }}
              >
                <img src="/icons/logout.svg" alt="Log out" className="inline-block align-middle h-5 w-5 flex-shrink-0" />
                <span className="align-middle leading-none">Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
