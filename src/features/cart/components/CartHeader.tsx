"use client";

import React from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { useRouter } from "next/navigation";

export function CartHeader() {
  const router = useRouter();

  return (
    <header className="h-[70px] bg-white border-b border-zinc-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push("/audition?tab=talent")}
            className="p-2 hover:bg-zinc-100 rounded-full transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-5 h-5 text-zinc-600 transition-transform group-hover:-translate-x-1" />
          </button>
          <h1 className="text-lg font-black text-zinc-900 uppercase tracking-tight">
            Marketplace Checkout
          </h1>
        </div>
        
        <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-50 border border-zinc-100 rounded-lg">
          <Lock className="w-3.5 h-3.5 text-zinc-400" />
          <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
            Secure Checkout
          </span>
        </div>
      </div>
    </header>
  );
}
