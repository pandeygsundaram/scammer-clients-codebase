"use client";

import { useMemo, useState } from "react";
import { X, Minus, Maximize2, Send } from "lucide-react";

interface TalentChatPopupProps {
  open: boolean;
  talent: {
    id: string;
    name: string;
    role: string;
    image?: string | null;
  } | null;
  contextBounds?: {
    left: number;
    top: number;
    width: number;
    height: number;
  } | null;
  onClose: () => void;
}

export default function TalentChatPopup({ open, talent, contextBounds, onClose }: TalentChatPopupProps) {
  const [message, setMessage] = useState("");

  const position = useMemo(() => {
    const panelWidth = 340;
    const panelHeight = 520;

    if (!contextBounds) {
      return { left: window.innerWidth - panelWidth - 24, top: 96 };
    }

    // Keep it visually connected to picker while slightly overlapping the right content area.
    const overlap = 110;
    const desiredLeft = contextBounds.left + contextBounds.width - overlap;
    const desiredTop = contextBounds.top + 110;

    const minLeft = 12;
    const maxLeft = Math.max(minLeft, window.innerWidth - panelWidth - 12);
    const minTop = 12;
    const maxTop = Math.max(minTop, window.innerHeight - panelHeight - 12);

    return {
      left: Math.min(Math.max(desiredLeft, minLeft), maxLeft),
      top: Math.min(Math.max(desiredTop, minTop), maxTop),
    };
  }, [contextBounds]);

  if (!open || !talent) return null;

  return (
    <>
      <button className="fixed inset-0 z-[82] cursor-default" onClick={onClose} aria-label="Close chat popup" />
      <div
        className="fixed z-[100] flex flex-col bg-white shadow-2xl border border-zinc-200/60 overflow-hidden rounded-2xl h-[520px] w-[340px]"
        style={{ left: `${position.left}px`, top: `${position.top}px` }}
      >
        <div className="flex items-center justify-between px-4 py-3 flex-shrink-0 select-none bg-white border-b border-zinc-100">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative flex-shrink-0">
              <div className="h-10 w-10 rounded-full overflow-hidden bg-zinc-100 shadow-sm border border-zinc-100">
                {talent.image ? (
                  <img src={talent.image} alt={talent.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-xs font-bold text-zinc-500">
                    {talent.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )}
              </div>
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-zinc-900 leading-tight truncate">{talent.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-zinc-500 font-medium truncate text-[12px]">{talent.role}</span>
                <span className="h-1 w-1 rounded-full bg-zinc-200" />
                <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-tight">Online</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button className="h-8 w-8 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-900 flex items-center justify-center transition-colors" title="Minimize">
              <Minus className="h-4 w-4" />
            </button>
            <button className="h-8 w-8 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-900 flex items-center justify-center transition-colors" title="Maximize">
              <Maximize2 className="h-4 w-4" />
            </button>
            <button onClick={onClose} className="h-8 w-8 rounded-full hover:bg-red-50 text-zinc-400 hover:text-red-600 flex items-center justify-center transition-colors" title="Close">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col flex-1 min-h-0 bg-[#FBFBFC]">
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
            <div className="flex items-center gap-2 my-1">
              <div className="flex-1 h-px bg-zinc-100" />
              <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest px-1">Today</span>
              <div className="flex-1 h-px bg-zinc-100" />
            </div>
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <div className="h-14 w-14 rounded-full overflow-hidden ring-4 ring-white shadow-sm bg-zinc-100">
                {talent.image ? (
                  <img src={talent.image} alt={talent.name} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="text-center">
                <p className="text-[13px] font-bold text-zinc-900">{talent.name}</p>
                <p className="text-[11px] text-zinc-500 mt-1 max-w-[180px] leading-relaxed mx-auto">Send a message to start discussing your project.</p>
              </div>
            </div>
          </div>

          <div className="px-3 pb-3 pt-1 bg-[#FBFBFC]">
            <div className="flex flex-wrap gap-1.5">
              {[
                "Are you available for Pushpa 3 shoot?",
                "What's your bulk booking rate?",
                "Can we schedule a call?",
                "Send me your portfolio",
              ].map((q) => (
                <button key={q} className="text-[11px] font-medium px-3 py-1 rounded-full bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-900 hover:text-zinc-900 transition-all shadow-xs">
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-3 bg-white border-t border-zinc-100">
            <input
              type="text"
              placeholder="Type a message…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 h-9 px-4 rounded-full text-[12px] bg-zinc-50 border border-zinc-200 focus:border-zinc-300 focus:bg-white focus:outline-none transition-all placeholder-zinc-400"
            />
            <button
              disabled={!message.trim()}
              className={`h-9 w-9 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
                message.trim() ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-400 cursor-not-allowed"
              }`}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
