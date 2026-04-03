// components/magazines/MagazineDetailsDrawer.tsx
'use client';

import {
  X, Bookmark, GitCompare, Calendar, Share2, Clock, Users,
  Globe, Star, Award, BookOpen, Image, Plus, ChevronLeft,
  ChevronRight, Languages, FileText
} from 'lucide-react';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { Button } from '../ui/button';
import {
  Sheet, SheetContent, SheetDescription, SheetTitle,
} from '../ui/sheet';
import { ScrollArea } from '../ui/scroll-area';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '../ui/dialog';
import { Separator } from '../ui/separator';

// ─── Types ───────────────────────────────────────────────────────────────────
interface MagazineAgency {
  id: string | number;
  name: string;
  description?: string;
  language?: string;
  frequency?: string;
  readership?: string;
  circulation?: string;
  established_year?: string;
  category?: string;
  logo_url?: string;
}

interface MagazineDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  magazine: MagazineAgency | null;
  onAddToCart?: (data: any) => void;
  onCompare?: (id: string) => void;
  onSave?: (id: string) => void;
}

// ─── Magazine Ad Formats ─────────────────────────────────────────────────────
const MAGAZINE_AD_FORMATS = {
  standard: [
    { id: 'mag-full-bleed',       name: 'Full Page (Bleed)',           price: 250000, size: '21.6cm × 27.9cm', desc: 'Extends to page edges' },
    { id: 'mag-full-non-bleed',   name: 'Full Page (Non-Bleed)',       price: 220000, size: '19.1cm × 25.4cm', desc: 'With margins' },
    { id: 'mag-half-horizontal',  name: 'Half Page (Horizontal)',      price: 140000, size: '19.1cm × 12.4cm' },
    { id: 'mag-half-vertical',    name: 'Half Page (Vertical)',        price: 140000, size: '9.5cm × 25.4cm' },
    { id: 'mag-quarter',          name: 'Quarter Page',                price: 85000,  size: '9.5cm × 12.4cm' },
    { id: 'mag-dps',              name: 'Double Page Spread (DPS)',    price: 450000, size: '43.2cm × 27.9cm', desc: 'Two facing pages' },
  ],
  coverPositions: [
    { id: 'mag-ifc',      name: 'Inside Front Cover (IFC)', price: 400000, desc: '2nd Cover — Highest visibility after front' },
    { id: 'mag-ibc',      name: 'Inside Back Cover (IBC)',  price: 350000, desc: '3rd Cover — Premium reader attention' },
    { id: 'mag-obc',      name: 'Back Cover (OBC)',         price: 500000, desc: '4th Cover — Maximum shelf visibility' },
    { id: 'mag-gatefold', name: 'Gatefold (3-Panel)',       price: 750000, desc: 'Fold-out cover for luxury brands' },
  ],
  special: [
    { id: 'mag-strip',        name: 'Strip Ad',                    price: 65000,  size: '19.1cm × 5cm',  desc: 'Horizontal banner across page' },
    { id: 'mag-island',       name: 'Island Ad',                   price: 180000, size: '12cm × 15cm',   desc: 'Surrounded by editorial content' },
    { id: 'mag-advertorial',  name: 'Advertorial',                 price: 200000,                        desc: 'Editorial-style sponsored content' },
    { id: 'mag-belly-band',   name: 'Belly Band',                  price: 300000,                        desc: 'Wrap band around cover exterior' },
    { id: 'mag-bound-insert', name: 'Bound Insert (Multi-Page)',   price: 550000,                        desc: '4-8 page stitched insert' },
    { id: 'mag-tip-on',       name: 'Tip-On Card / Sample',        price: 180000,                        desc: 'Glued card or product sample' },
  ],
};

// ─── Placement Options ───────────────────────────────────────────────────────
const MAG_PLACEMENTS = [
  { id: 'premium',        label: 'Premium (Near Cover/TOC)', multiplier: 1.4 },
  { id: 'center-spread',  label: 'Center Spread',            multiplier: 1.2 },
  { id: 'rob',            label: 'Run of Book (ROB)',         multiplier: 1.0 },
  { id: 'facing-matter',  label: 'Facing Matter',            multiplier: 1.15 },
];

// ─── Magazine cover flipbook config ─────────────────────────────────────────
const COVER_PAGES: Record<string, {
  pages: { label: string; sublabel?: string; isAd?: boolean; gradient: string; textColor: string; icon?: string }[];
  startPage: number;
}> = {
  'mag-ifc': {
    startPage: 0,
    pages: [
      { label: 'Front Cover',          sublabel: 'Magazine Title', gradient: 'from-slate-700 to-slate-900', textColor: 'text-white' },
      { label: 'Inside Front Cover',   sublabel: 'YOUR AD HERE',  isAd: true, gradient: 'from-rose-400 to-rose-600',    textColor: 'text-white', icon: 'ad' },
      { label: 'Page 1',               sublabel: 'Table of Contents', gradient: 'from-slate-50 to-slate-100', textColor: 'text-slate-700' },
    ],
  },
  'mag-ibc': {
    startPage: 0,
    pages: [
      { label: 'Last Feature',         sublabel: 'Final Article', gradient: 'from-slate-50 to-slate-100',  textColor: 'text-slate-700' },
      { label: 'Inside Back Cover',    sublabel: 'YOUR AD HERE',  isAd: true, gradient: 'from-teal-400 to-teal-600',    textColor: 'text-white', icon: 'ad' },
      { label: 'Back Cover',           sublabel: '4th Cover',     gradient: 'from-slate-600 to-slate-800', textColor: 'text-white' },
    ],
  },
  'mag-obc': {
    startPage: 0,
    pages: [
      { label: 'Inside Back Cover',    sublabel: '3rd Cover',     gradient: 'from-slate-200 to-slate-300', textColor: 'text-slate-700' },
      { label: 'Back Cover (OBC)',     sublabel: 'YOUR AD HERE',  isAd: true, gradient: 'from-amber-400 to-yellow-500', textColor: 'text-white', icon: 'premium' },
    ],
  },
  'mag-gatefold': {
    startPage: 0,
    pages: [
      { label: 'Gatefold Left',        sublabel: 'YOUR AD (Panel 1)', isAd: true, gradient: 'from-violet-300 to-violet-500', textColor: 'text-white' },
      { label: 'Front Cover',          sublabel: 'Magazine Title',               gradient: 'from-slate-700 to-slate-900',    textColor: 'text-white' },
      { label: 'Gatefold Right',       sublabel: 'YOUR AD (Panel 2)', isAd: true, gradient: 'from-violet-400 to-violet-600', textColor: 'text-white', icon: 'ad' },
    ],
  },
};

// ─── Flipbook Component ───────────────────────────────────────────────────────
const MagazineFlipbook = ({ formatId }: { formatId: string }) => {
  const config = COVER_PAGES[formatId];
  const [currentSpread, setCurrentSpread] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState<'left' | 'right'>('right');

  const pages = config?.pages || [];
  const maxSpread = Math.max(0, pages.length - 2);

  const flipPage = useCallback((dir: 'left' | 'right') => {
    if (isFlipping) return;
    const next = dir === 'right' ? currentSpread + 1 : currentSpread - 1;
    if (next < 0 || next > maxSpread) return;
    setFlipDirection(dir);
    setIsFlipping(true);
    setTimeout(() => { setCurrentSpread(next); setIsFlipping(false); }, 350);
  }, [isFlipping, currentSpread, maxSpread]);

  if (!config || pages.length < 2) return null;

  const leftPage  = pages[currentSpread];
  const rightPage = pages[Math.min(currentSpread + 1, pages.length - 1)];

  const renderPage = (page: typeof pages[0], side: 'left' | 'right') => (
    <div className={`relative w-[110px] h-[150px] bg-gradient-to-br ${page.gradient} ${side === 'left' ? 'rounded-l-md' : 'rounded-r-md'} flex flex-col items-center justify-center overflow-hidden shadow-inner`}>
      {!page.isAd && (
        <div className="absolute inset-0 px-3 py-5 opacity-20">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="w-full h-[2.5px] bg-current rounded mb-1.5 opacity-40" style={{ width: `${65 + (i * 7) % 30}%` }} />
          ))}
        </div>
      )}
      {page.isAd && (
        <>
          <div className="absolute inset-1 border-2 border-white/30 rounded-sm border-dashed" />
          <div className="absolute top-1.5 right-1.5 bg-white/20 backdrop-blur-sm px-1.5 py-0.5 rounded text-[6px] text-white/90 tracking-wider uppercase">Ad Spot</div>
        </>
      )}
      <div className={`relative z-10 text-center px-2 ${page.textColor}`}>
        {page.isAd ? (
          <>
            {page.icon === 'premium' ? <Star className="w-6 h-6 mx-auto mb-1 drop-shadow" /> : <Award className="w-6 h-6 mx-auto mb-1 drop-shadow" />}
            <div className="text-[10px] font-semibold drop-shadow-sm">{page.label}</div>
            <div className="text-[8px] mt-0.5 opacity-90 tracking-wide">{page.sublabel}</div>
          </>
        ) : (
          <>
            <BookOpen className="w-4 h-4 mx-auto mb-1 opacity-60" />
            <div className="text-[9px] font-medium">{page.label}</div>
            <div className="text-[7px] mt-0.5 opacity-70">{page.sublabel}</div>
          </>
        )}
      </div>
      {side === 'left'  && <div className="absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-black/10 to-transparent" />}
      {side === 'right' && <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/10 to-transparent" />}
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="relative flex items-center">
        <button onClick={() => flipPage('left')} disabled={currentSpread <= 0 || isFlipping}
          className={`absolute -left-7 z-20 p-1 rounded-full transition-all ${currentSpread > 0 && !isFlipping ? 'text-slate-600 hover:bg-slate-200 cursor-pointer' : 'text-slate-300 cursor-not-allowed'}`}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="relative flex" style={{ perspective: '800px' }}>
          <div style={{ transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)', transformStyle: 'preserve-3d', transformOrigin: 'right center', transform: isFlipping && flipDirection === 'left' ? 'rotateY(20deg)' : 'rotateY(0deg)' }}>
            {renderPage(leftPage, 'left')}
          </div>
          <div className="w-[2px] bg-gradient-to-b from-slate-400 via-slate-300 to-slate-400 shadow-md z-10" />
          <div style={{ transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)', transformStyle: 'preserve-3d', transformOrigin: 'left center', transform: isFlipping && flipDirection === 'right' ? 'rotateY(-20deg)' : 'rotateY(0deg)' }}>
            {renderPage(rightPage, 'right')}
          </div>
        </div>
        <button onClick={() => flipPage('right')} disabled={currentSpread >= maxSpread || isFlipping}
          className={`absolute -right-7 z-20 p-1 rounded-full transition-all ${currentSpread < maxSpread && !isFlipping ? 'text-slate-600 hover:bg-slate-200 cursor-pointer' : 'text-slate-300 cursor-not-allowed'}`}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="flex items-center gap-1">
        {Array.from({ length: maxSpread + 1 }).map((_, i) => (
          <button key={i} onClick={() => { if (i !== currentSpread && !isFlipping) { setFlipDirection(i > currentSpread ? 'right' : 'left'); setIsFlipping(true); setTimeout(() => { setCurrentSpread(i); setIsFlipping(false); }, 350); } }}
            className={`rounded-full transition-all ${i === currentSpread ? 'w-4 h-1.5 bg-[#4880FF]' : 'w-1.5 h-1.5 bg-slate-300 hover:bg-slate-400 cursor-pointer'}`} />
        ))}
      </div>
      <div className="text-[9px] text-slate-400 tracking-wide">Flip to preview ad placement</div>
    </div>
  );
};

// ─── Mag Page Shell ───────────────────────────────────────────────────────────
const MagPageShell = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`w-[120px] h-[158px] bg-white rounded shadow-[0_2px_10px_rgba(0,0,0,0.12)] relative overflow-hidden flex flex-col ${className}`}>
    <div className="h-[12px] bg-slate-800 flex items-center justify-between px-2 shrink-0">
      <div className="flex gap-0.5"><div className="w-[16px] h-[1.5px] bg-white/60 rounded-full" /><div className="w-[8px] h-[1.5px] bg-white/40 rounded-full" /></div>
      <div className="w-[4px] h-[4px] rounded-full border border-white/40" />
    </div>
    {children}
    <div className="h-[8px] border-t border-slate-100 flex items-center justify-center shrink-0">
      <div className="w-[6px] h-[1px] bg-slate-300 rounded-full" />
    </div>
  </div>
);

// ─── Magazine Ad Preview ──────────────────────────────────────────────────────
const MagazineAdPreview = ({ formatId }: { formatId: string }) => {
  const renderPreview = () => {
    switch (formatId) {
      case 'mag-full-bleed':
        return (
          <div className="w-[120px] h-[158px] rounded shadow-[0_2px_10px_rgba(0,0,0,0.12)] relative overflow-hidden bg-gradient-to-br from-[#4880FF]/20 via-blue-100 to-indigo-100">
            <div className="absolute inset-0 border-2 border-dashed border-[#4880FF]/40" />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-3">
              <div className="w-[46px] h-[46px] rounded-lg bg-[#4880FF]/15 border border-[#4880FF]/30 flex items-center justify-center mb-2">
                <Image className="w-5 h-5 text-[#4880FF]/60" />
              </div>
              <div className="w-[65px] h-[2.5px] bg-[#4880FF]/25 rounded-full mb-1.5" />
              <div className="w-[45px] h-[2.5px] bg-[#4880FF]/15 rounded-full mb-1" />
              <div className="w-[35px] h-[2.5px] bg-[#4880FF]/10 rounded-full" />
            </div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-[#4880FF] text-white text-[5px] px-1 py-0.5 rounded-b tracking-wider">BLEED</div>
          </div>
        );
      case 'mag-full-non-bleed':
        return (
          <MagPageShell>
            <div className="flex-1 relative p-1.5">
              <div className="absolute inset-0 bg-slate-50" />
              <div className="relative m-1 bg-gradient-to-br from-blue-50 to-indigo-50 border border-[#4880FF]/25 rounded-sm flex flex-col items-center justify-center h-[calc(100%-8px)]">
                <div className="w-[40px] h-[35px] rounded bg-[#4880FF]/10 border border-[#4880FF]/20 flex items-center justify-center mb-1.5">
                  <Image className="w-4 h-4 text-[#4880FF]/50" />
                </div>
                <div className="w-[50px] h-[2px] bg-[#4880FF]/20 rounded-full mb-1" />
                <div className="w-[35px] h-[2px] bg-[#4880FF]/15 rounded-full" />
              </div>
            </div>
          </MagPageShell>
        );
      case 'mag-half-horizontal':
        return (
          <MagPageShell>
            <div className="flex-1 flex flex-col">
              <div className="flex-1 p-2 border-b border-dashed border-slate-200">
                <div className="w-[55px] h-[2px] bg-slate-300 rounded-full mb-1.5" />
                {[90,78,65,80].map((w,i) => <div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{ width:`${w}%` }} />)}
              </div>
              <div className="h-[55px] bg-gradient-to-r from-purple-50 to-violet-50 border-t-2 border-purple-400 flex items-center justify-center relative">
                <div className="absolute inset-0 border border-dashed border-purple-300/50 m-0.5" />
                <div className="text-center">
                  <div className="w-[35px] h-[20px] rounded bg-purple-100 border border-purple-200 flex items-center justify-center mx-auto mb-1">
                    <Image className="w-3 h-3 text-purple-400" />
                  </div>
                  <div className="text-[6px] text-purple-600 font-semibold tracking-wide">YOUR AD</div>
                </div>
              </div>
            </div>
          </MagPageShell>
        );
      case 'mag-half-vertical':
        return (
          <MagPageShell>
            <div className="flex-1 flex">
              <div className="flex-1 p-1.5 border-r border-dashed border-slate-200">
                <div className="w-[38px] h-[2px] bg-slate-300 rounded-full mb-1.5" />
                {[85,72,68,78,62,74].map((w,i) => <div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{ width:`${w}%` }} />)}
              </div>
              <div className="w-[46px] bg-gradient-to-b from-indigo-50 to-blue-50 border-l-2 border-indigo-400 flex items-center justify-center relative">
                <div className="absolute inset-0 border border-dashed border-indigo-300/50 m-0.5" />
                <div className="text-center">
                  <div className="w-[24px] h-[24px] rounded bg-indigo-100 border border-indigo-200 flex items-center justify-center mx-auto mb-1">
                    <Image className="w-2.5 h-2.5 text-indigo-400" />
                  </div>
                  <div className="text-[5px] text-indigo-600 font-semibold">YOUR<br/>AD</div>
                </div>
              </div>
            </div>
          </MagPageShell>
        );
      case 'mag-quarter':
        return (
          <MagPageShell>
            <div className="flex-1 p-1.5 relative">
              <div className="w-[58px] h-[2px] bg-slate-300 rounded-full mb-1.5" />
              <div className="flex gap-1 mb-1.5">
                <div className="flex-1">{[80,70,65,75].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}</div>
                <div className="flex-1">{[75,68,80,62].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}</div>
              </div>
              <div className="w-full h-[16px] bg-slate-100 border border-slate-200 rounded mb-1.5" />
              <div className="flex gap-1">
                <div className="flex-1">{[78,65,70].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}</div>
                <div className="w-[42px] h-[42px] bg-gradient-to-br from-emerald-50 to-green-50 border-2 border-emerald-400 rounded-sm flex items-center justify-center relative shrink-0">
                  <div className="absolute inset-0 border border-dashed border-emerald-300/50 m-0.5 rounded-sm" />
                  <div className="text-center">
                    <div className="w-[14px] h-[12px] rounded bg-emerald-100 border border-emerald-200 flex items-center justify-center mx-auto mb-0.5">
                      <Image className="w-1.5 h-1.5 text-emerald-400" />
                    </div>
                    <div className="text-[4px] text-emerald-600 font-semibold">YOUR AD</div>
                  </div>
                </div>
              </div>
            </div>
          </MagPageShell>
        );
      case 'mag-dps':
        return (
          <div className="flex items-center">
            <div className="w-[96px] h-[130px] bg-gradient-to-r from-amber-100/80 to-amber-50 rounded-l shadow-[0_2px_10px_rgba(0,0,0,0.12)] relative overflow-hidden">
              <div className="absolute inset-0 border-2 border-dashed border-amber-400/40 m-1" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="w-[48px] h-[38px] rounded bg-amber-200/50 border border-amber-300 flex items-center justify-center mb-1.5">
                  <Image className="w-4 h-4 text-amber-500/60" />
                </div>
                <div className="w-[45px] h-[2px] bg-amber-300/50 rounded-full mb-1" />
                <div className="w-[30px] h-[2px] bg-amber-200/50 rounded-full" />
              </div>
              <div className="absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-black/8 to-transparent" />
            </div>
            <div className="w-[2px] h-[130px] bg-gradient-to-b from-slate-400 via-slate-300 to-slate-400 shadow-sm z-10" />
            <div className="w-[96px] h-[130px] bg-gradient-to-l from-amber-100/80 to-amber-50 rounded-r shadow-[0_2px_10px_rgba(0,0,0,0.12)] relative overflow-hidden">
              <div className="absolute inset-0 border-2 border-dashed border-amber-400/40 m-1" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-[7px] text-amber-600 font-semibold tracking-widest mb-1.5">YOUR AD</div>
                <div className="w-[45px] h-[2px] bg-amber-300/50 rounded-full mb-1" />
                <div className="w-[56px] h-[2px] bg-amber-200/50 rounded-full mb-1" />
                <div className="w-[34px] h-[2px] bg-amber-200/40 rounded-full" />
              </div>
              <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/8 to-transparent" />
            </div>
          </div>
        );
      case 'mag-strip':
        return (
          <MagPageShell>
            <div className="flex-1 p-1.5">
              <div className="w-[58px] h-[2px] bg-slate-300 rounded-full mb-1.5" />
              {[80,70,62].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}
              <div className="my-1.5 h-[18px] bg-gradient-to-r from-cyan-50 to-sky-50 border-y-2 border-cyan-400 flex items-center justify-center relative">
                <div className="absolute inset-0 border border-dashed border-cyan-300/50" />
                <div className="flex items-center gap-1">
                  <div className="w-[10px] h-[10px] rounded bg-cyan-100 border border-cyan-200" />
                  <div className="text-[5px] text-cyan-600 font-semibold tracking-wide">STRIP AD</div>
                </div>
              </div>
              {[75,68,60,72].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}
            </div>
          </MagPageShell>
        );
      case 'mag-island':
        return (
          <MagPageShell>
            <div className="flex-1 p-1.5 relative">
              <div className="w-[55px] h-[2px] bg-slate-300 rounded-full mb-1.5" />
              <div className="flex gap-1 mb-1">{['left','right'].map(s=><div key={s} className="flex-1">{[82,70].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}</div>)}</div>
              <div className="flex gap-1 mb-1">
                <div className="flex-1">{[78,62,72].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}</div>
                <div className="w-[40px] h-[44px] bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-400 rounded-sm flex items-center justify-center relative shrink-0">
                  <div className="absolute inset-0 border border-dashed border-emerald-300/50 m-0.5 rounded-sm" />
                  <div className="text-center">
                    <div className="w-[16px] h-[14px] rounded bg-emerald-100 border border-emerald-200 flex items-center justify-center mx-auto mb-0.5"><Image className="w-2 h-2 text-emerald-400" /></div>
                    <div className="text-[4px] text-emerald-600 font-semibold">YOUR AD</div>
                  </div>
                </div>
              </div>
              {[78,65,70].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}
            </div>
          </MagPageShell>
        );
      case 'mag-advertorial':
        return (
          <MagPageShell>
            <div className="flex-1 p-1.5 relative bg-gradient-to-b from-pink-50/50 to-white">
              <div className="bg-pink-500 text-white text-[4px] px-1 py-[1px] rounded-sm inline-block mb-1 tracking-wider">SPONSORED</div>
              <div className="w-[72px] h-[2px] bg-slate-400 rounded-full mb-1" />
              <div className="w-full h-[32px] bg-gradient-to-br from-pink-100 to-rose-100 border border-pink-200 rounded mb-1.5 flex items-center justify-center">
                <Image className="w-3 h-3 text-pink-300" />
              </div>
              {[82,72,65,76,60].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}
              <div className="mt-1.5 w-[42px] h-[8px] bg-pink-400 rounded-full mx-auto flex items-center justify-center">
                <div className="text-[3px] text-white tracking-wider font-semibold">LEARN MORE</div>
              </div>
            </div>
          </MagPageShell>
        );
      case 'mag-belly-band':
        return (
          <div className="relative">
            <div className="w-[120px] h-[158px] bg-gradient-to-br from-slate-700 to-slate-900 rounded shadow-[0_2px_12px_rgba(0,0,0,0.15)] relative overflow-hidden">
              <div className="absolute top-3 left-3 right-3"><div className="w-[55px] h-[2.5px] bg-white/30 rounded-full mb-1" /><div className="w-[38px] h-[2px] bg-white/20 rounded-full" /></div>
              <div className="absolute bottom-4 left-3"><div className="w-[45px] h-[2px] bg-white/15 rounded-full mb-1" /><div className="w-[30px] h-[2px] bg-white/10 rounded-full" /></div>
              <div className="absolute top-[32px] left-1/2 -translate-x-1/2 w-[50px] h-[50px] rounded bg-white/10 border border-white/15" />
            </div>
            <div className="absolute inset-x-[-5px] top-[58px] h-[36px] bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 flex items-center justify-center shadow-lg rounded-sm z-10 border-y border-white/20">
              <div className="absolute inset-0 border border-dashed border-white/30 m-0.5" />
              <div className="text-center text-white">
                <div className="text-[7px] font-semibold tracking-wide">YOUR AD — BELLY BAND</div>
                <div className="text-[5px] opacity-80 mt-0.5">Wraps around magazine exterior</div>
              </div>
            </div>
          </div>
        );
      case 'mag-bound-insert':
        return (
          <div className="relative flex items-center" style={{ perspective: '600px' }}>
            <div className="w-[36px] h-[140px] bg-white rounded-l shadow-md relative overflow-hidden z-0">
              <div className="p-1 pt-2.5 space-y-[2.5px]">{[85,72,65,78,62,68,74,60].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full" style={{width:`${w}%`}}/>)}</div>
              <div className="absolute inset-y-0 right-0 w-1.5 bg-gradient-to-l from-black/5 to-transparent" />
            </div>
            <div className="w-[55px] h-[148px] relative z-10" style={{ transform: 'rotateY(-5deg)' }}>
              <div className="absolute inset-0 bg-sky-100 rounded-sm shadow-sm translate-x-[2px] translate-y-[2px]" />
              <div className="absolute inset-0 bg-gradient-to-br from-sky-100 to-blue-100 border-2 border-sky-400 rounded-sm shadow-lg flex flex-col items-center justify-center">
                <div className="absolute inset-0 border border-dashed border-sky-300/50 m-1 rounded-sm" />
                <BookOpen className="w-5 h-5 text-sky-500 mb-1" />
                <div className="text-[6px] text-sky-700 font-semibold">INSERT</div>
                <div className="text-[5px] text-sky-500 mt-0.5">4-8 pages</div>
              </div>
            </div>
            <div className="w-[36px] h-[140px] bg-white rounded-r shadow-md relative overflow-hidden z-0">
              <div className="p-1 pt-2.5 space-y-[2.5px]">{[78,68,82,62,72,66,76,58].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full" style={{width:`${w}%`}}/>)}</div>
              <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/5 to-transparent" />
            </div>
          </div>
        );
      case 'mag-tip-on':
        return (
          <MagPageShell>
            <div className="flex-1 p-1.5 relative">
              {[78,65,55].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}
              <div className="w-full h-[18px] bg-slate-100 border border-slate-200 rounded my-1.5" />
              {[72,62,55].map((w,i)=><div key={i} className="h-[1.5px] bg-slate-200 rounded-full mb-1" style={{width:`${w}%`}}/>)}
              <div className="absolute top-[28px] left-[18px] w-[62px] h-[50px] bg-gradient-to-br from-lime-100 to-green-100 border-2 border-lime-400 rounded shadow-[0_3px_8px_rgba(0,0,0,0.15)] flex items-center justify-center" style={{ transform: 'rotate(-4deg)' }}>
                <div className="absolute inset-0 border border-dashed border-lime-300/60 m-0.5 rounded" />
                <div className="text-center">
                  <div className="w-[20px] h-[16px] rounded bg-lime-200 border border-lime-300 flex items-center justify-center mx-auto mb-0.5"><Image className="w-2 h-2 text-lime-500" /></div>
                  <div className="text-[5px] text-lime-700 font-semibold">TIP-ON</div>
                </div>
              </div>
            </div>
          </MagPageShell>
        );
      default:
        return (
          <div className="w-[120px] h-[120px] bg-slate-50 border-2 border-slate-200 rounded flex items-center justify-center">
            <div className="text-center"><BookOpen className="w-6 h-6 text-slate-400 mx-auto mb-1" /><div className="text-[9px] text-slate-500">Select Format</div></div>
          </div>
        );
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center overflow-hidden">
      {renderPreview()}
    </div>
  );
};

// ─── Generate upcoming issues ─────────────────────────────────────────────────
function getUpcomingIssues(frequency: string) {
  const now = new Date(2026, 2, 2); // Mar 2 2026
  const count = frequency === 'Weekly' ? 6 : frequency === 'Bi-Weekly' ? 5 : 4;
  const issues = [];
  for (let i = 0; i < count; i++) {
    let issueDate: Date;
    if (frequency === 'Weekly')     issueDate = new Date(now.getTime() + (i+1)*7*24*3600*1000);
    else if (frequency === 'Bi-Weekly') issueDate = new Date(now.getTime() + (i+1)*14*24*3600*1000);
    else issueDate = new Date(now.getFullYear(), now.getMonth() + i + 1, 1);
    const multiplier = i === 0 ? 1.1 : i < 2 ? 1.0 : 0.95;
    let label: string;
    if (frequency === 'Weekly')     label = `Week of ${issueDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}`;
    else if (frequency === 'Bi-Weekly') label = issueDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    else label = issueDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    issues.push({ id: `issue-${i+1}`, label, multiplier, date: issueDate });
  }
  return issues;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function MagazineDetailsDrawer({ open, onClose, magazine, onAddToCart, onCompare, onSave }: MagazineDetailsDrawerProps) {
  const [selectedFormat,  setSelectedFormat]  = useState('mag-full-bleed');
  const [selectedPlacement, setSelectedPlacement] = useState('rob');
  const [selectedIssues,  setSelectedIssues]  = useState<string[]>(['issue-1']);
  const [showQuoteModal,  setShowQuoteModal]   = useState(false);
  const [projectName,     setProjectName]      = useState('');
  const [adRequirements,  setAdRequirements]   = useState('');

  // Reset on open
  useEffect(() => {
    if (open) { setSelectedFormat('mag-full-bleed'); setSelectedPlacement('rob'); setSelectedIssues(['issue-1']); }
  }, [magazine?.id, open]);

  const frequency = magazine?.frequency || 'Monthly';
  const MAG_ISSUES = useMemo(() => getUpcomingIssues(frequency), [frequency]);

  const isCoverFormat = useMemo(() =>
    MAGAZINE_AD_FORMATS.coverPositions.some(f => f.id === selectedFormat), [selectedFormat]);

  const getSelectedFormatData = () => {
    const all = [...MAGAZINE_AD_FORMATS.standard, ...MAGAZINE_AD_FORMATS.coverPositions, ...MAGAZINE_AD_FORMATS.special];
    return all.find(f => f.id === selectedFormat) || MAGAZINE_AD_FORMATS.standard[0];
  };

  const getIssuePrice = (issueId: string) => {
    const fmt     = getSelectedFormatData();
    const placeMult = isCoverFormat ? 1 : (MAG_PLACEMENTS.find(p => p.id === selectedPlacement)?.multiplier || 1);
    const issue   = MAG_ISSUES.find(i => i.id === issueId);
    return Math.round(fmt.price * placeMult * (issue?.multiplier || 1));
  };

  const calculateTotal = () =>
    selectedIssues.reduce((sum, id) => sum + getIssuePrice(id), 0);

  const toggleIssue = (id: string) =>
    setSelectedIssues(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const totalBase = calculateTotal();
  const gst       = Math.round(totalBase * 0.18);
  const totalPay  = totalBase + gst;

  const handleAddToCart = () => {
    const fmt = getSelectedFormatData();
    if (selectedIssues.length === 0) return;
    onAddToCart?.({
      magazine_id: magazine?.id,
      magazine_name: magazine?.name,
      format: fmt.id,
      format_name: fmt.name,
      placement: isCoverFormat ? 'Fixed Position' : (MAG_PLACEMENTS.find(p => p.id === selectedPlacement)?.label || 'ROB'),
      selected_issues: selectedIssues,
      base_price: totalBase,
      total_price: totalPay,
    });
    onClose();
  };

  const handleQuoteRequest = () => {
    if (!projectName.trim() || !adRequirements.trim()) return;
    setShowQuoteModal(false);
    setProjectName('');
    setAdRequirements('');
  };

  if (!open || !magazine) return null;

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent className="w-full sm:max-w-[960px] p-0 gap-0 flex flex-col overflow-hidden font-['Poppins'] [&>button]:!hidden">
          <SheetTitle className="sr-only">{magazine.name}</SheetTitle>
          <SheetDescription className="sr-only">Magazine advertising options</SheetDescription>

          {/* ━━━ HEADER ━━━ */}
          <div className="px-4 pt-3 pb-3 border-b border-border bg-white flex-shrink-0">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 space-y-1.5 min-w-0">
                <h2 className="text-xl font-bold text-slate-900 leading-tight font-['Poppins']">{magazine.name}</h2>

                {magazine.description && (
                  <div className="pl-3 border-l-2 border-slate-300">
                    <p className="text-[12px] text-slate-600 leading-relaxed font-['Poppins'] line-clamp-2">{magazine.description}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5">
                  {[
                    { icon: <Languages className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#4880FF]" />, value: magazine.language },
                    { icon: <Clock      className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#4880FF]" />, value: magazine.frequency },
                    { icon: <Users      className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#4880FF]" />, value: magazine.readership && `${magazine.readership} Readership` },
                    { icon: <BookOpen   className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#4880FF]" />, value: magazine.circulation && `${magazine.circulation} Circulation` },
                    { icon: <Calendar   className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#4880FF]" />, value: magazine.established_year },
                    { icon: <Star       className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#4880FF]" />, value: magazine.category },
                  ].filter(b => b.value).map((badge, i) => (
                    <div key={i} className="flex items-center gap-2 group">
                      <div className="p-1 rounded-full bg-slate-100 group-hover:bg-[#4880FF]/10 transition-colors flex items-center justify-center">{badge.icon}</div>
                      <span className="text-[12px] font-semibold text-slate-700">{badge.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1 pt-0.5 flex-shrink-0">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" onClick={() => onCompare?.(String(magazine.id))} title="Compare"><GitCompare className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" onClick={() => onSave?.(String(magazine.id))} title="Save"><Bookmark className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" title="Share"><Share2 className="w-4 h-4" /></Button>
                <div className="w-px h-5 bg-slate-200 mx-1.5" />
                <button onClick={onClose} className="h-9 w-9 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"><X className="w-5 h-5" /></button>
              </div>
            </div>
          </div>

          {/* ━━━ BODY ━━━ */}
          <div className="flex-1 flex min-h-0 overflow-hidden">

            {/* ─── LEFT SIDEBAR — Ad Format Selection ─── */}
            <div className="w-[360px] shrink-0 flex flex-col border-r border-border">
              <div className="px-4 py-3 border-b border-border bg-white flex-shrink-0">
                <h4 className="text-sm flex items-center gap-2.5 text-slate-900 font-semibold">
                  <div className="flex items-center justify-center w-6 h-6 rounded bg-[#4880FF]/10 text-[#4880FF]">
                    <BookOpen className="w-3.5 h-3.5" />
                  </div>
                  Select Ad Format
                </h4>
              </div>

              <ScrollArea className="flex-1 bg-slate-50/50">
                <div className="p-4 space-y-4 pb-6 font-['Poppins']">

                  {/* Page Formats */}
                  <div>
                    <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                      <div className="w-1 h-4 bg-[#4880FF] rounded-full" />
                      Page Formats
                    </div>
                    <div className="space-y-1.5">
                      {MAGAZINE_AD_FORMATS.standard.map(fmt => {
                        const isSel = selectedFormat === fmt.id;
                        return (
                          <button key={fmt.id} onClick={() => setSelectedFormat(fmt.id)}
                            className={`w-full text-left px-3 py-3 rounded-md transition-all border ${isSel ? 'bg-[#4880FF]/5 text-[#4880FF] border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50 hover:text-slate-900'}`}>
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex-1">
                                <div className={`text-[14px] font-medium mb-0.5 ${isSel ? 'text-[#4880FF]' : 'text-slate-900'}`}>{fmt.name}</div>
                                {fmt.size && <div className={`text-[12px] ${isSel ? 'text-[#4880FF]/70' : 'text-slate-900'}`}>{fmt.size}</div>}
                                {fmt.desc && <div className={`text-[12px] ${isSel ? 'text-[#4880FF]/70' : 'text-slate-900'}`}>{fmt.desc}</div>}
                              </div>
                              <div className="text-right shrink-0">
                                <div className={`text-[12px] font-semibold ${isSel ? 'text-[#4880FF]' : 'text-slate-800'}`}>₹{fmt.price.toLocaleString('en-IN')}</div>
                                <div className={`text-[12px] mt-0.5 ${isSel ? 'text-[#4880FF]/70' : 'text-slate-900'}`}>per sq</div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cover Positions */}
                  <div>
                    <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-500" />
                      Premium Cover Positions
                    </div>
                    <div className="space-y-1.5">
                      {MAGAZINE_AD_FORMATS.coverPositions.map(fmt => {
                        const isSel = selectedFormat === fmt.id;
                        return (
                          <button key={fmt.id} onClick={() => setSelectedFormat(fmt.id)}
                            className={`w-full text-left px-3 py-3 rounded-md transition-all border ${isSel ? 'bg-[#4880FF] text-white border-[#4880FF] shadow-md scale-[1.01]' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'}`}>
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex-1">
                                <div className="font-medium text-[13px] mb-0.5 flex items-center gap-1">
                                  <Star className={`w-3 h-3 ${isSel ? 'text-yellow-300' : 'text-amber-500'}`} />
                                  {fmt.name}
                                </div>
                                <div className={`text-[12px] ${isSel ? 'text-white/80' : 'text-slate-800'}`}>{fmt.desc}</div>
                              </div>
                              <div className={`text-[14px] font-semibold shrink-0 ${isSel ? 'text-white' : 'text-slate-800'}`}>₹{fmt.price.toLocaleString('en-IN')}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Special Formats */}
                  <div>
                    <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                      <Star className="w-4 h-4 text-purple-500" />
                      Special Formats
                    </div>
                    <div className="space-y-1.5">
                      {MAGAZINE_AD_FORMATS.special.map(fmt => {
                        const isSel = selectedFormat === fmt.id;
                        return (
                          <button key={fmt.id} onClick={() => setSelectedFormat(fmt.id)}
                            className={`w-full text-left px-3 py-3 rounded-md transition-all border ${isSel ? 'bg-[#4880FF] text-white border-[#4880FF] shadow-md scale-[1.01]' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'}`}>
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex-1">
                                <div className={`font-medium text-[13px] mb-0.5 ${isSel ? 'text-white' : 'text-slate-900'}`}>{fmt.name}</div>
                                {fmt.size && <div className={`text-[12px] ${isSel ? 'text-white/80' : 'text-slate-800'}`}>{fmt.size}</div>}
                                {fmt.desc && <div className={`text-[12px] ${isSel ? 'text-white/80' : 'text-slate-800'}`}>{fmt.desc}</div>}
                              </div>
                              <div className={`text-[14px] font-semibold shrink-0 ${isSel ? 'text-white' : 'text-slate-800'}`}>₹{fmt.price.toLocaleString('en-IN')}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </div>

            {/* ─── RIGHT CONTENT ─── */}
            <div className="flex-1 flex flex-col min-w-0 bg-white">
              {/* Preview */}
              <div className="h-[200px] border-b border-border bg-slate-50/50 flex items-center justify-center p-4 flex-shrink-0 overflow-hidden">
                {COVER_PAGES[selectedFormat]
                  ? <MagazineFlipbook key={selectedFormat} formatId={selectedFormat} />
                  : <MagazineAdPreview formatId={selectedFormat} />}
              </div>

              {/* Configuration — scrollable */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-5 space-y-5 bg-slate-50 min-h-full font-['Poppins']">

                  {/* ── Placement + Issue Selection — two columns ── */}
                  <div className="grid grid-cols-2 gap-3 items-start">

                    {/* Left: Placement */}
                    <div>
                      <label className="text-[14px] font-bold text-slate-900 mb-2 flex items-center gap-1.5 font-['Poppins']">
                        <div className="w-1 h-3 bg-[#4880FF]" />
                        Position
                      </label>

                      {isCoverFormat ? (
                        <div className="space-y-1">
                          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-3 space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="p-1 rounded-md bg-amber-100 text-amber-600">
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                              </div>
                              <span className="text-[12px] font-semibold text-amber-700 font-['Poppins']">Premium Fixed Position</span>
                            </div>
                            <p className="text-[12px] text-amber-600/80 font-['Poppins'] leading-relaxed">Cover positions have a fixed placement — placement selection is not applicable for this premium ad format.</p>
                          </div>
                          <div className="bg-white border border-[#4880FF]/30 rounded-lg px-3 py-2 flex items-center gap-2.5">
                            <div className="w-3.5 h-3.5 rounded-full bg-[#4880FF] flex items-center justify-center shrink-0"><div className="w-1 h-1 rounded-full bg-white" /></div>
                            <span className="text-[12px] font-semibold text-[#4880FF] font-['Poppins']">{getSelectedFormatData().name}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {MAG_PLACEMENTS.map(pl => {
                            const isSel = selectedPlacement === pl.id;
                            return (
                              <button key={pl.id} onClick={() => setSelectedPlacement(pl.id)}
                                className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group ${isSel ? 'bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}>
                                <div className="flex items-center gap-2.5">
                                  <div className={`w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center transition-all ${isSel ? 'border-[#4880FF] bg-[#4880FF]' : 'border-slate-300 bg-white group-hover:border-slate-400'}`}>
                                    {isSel && <div className="w-1 h-1 rounded-full bg-white shadow-sm" />}
                                  </div>
                                  <span className="font-medium text-[12px] font-['Poppins'] text-slate-900">{pl.label}</span>
                                </div>
                                <span className="text-[12px] font-semibold text-slate-800 font-['Poppins']">
                                  {pl.multiplier === 1 ? 'Std' : `+${Math.round((pl.multiplier - 1) * 100)}%`}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Right: Issue Selection */}
                    <div>
                      <label className="text-[14px] font-bold text-slate-900 mb-2 flex items-center gap-1.5 font-['Poppins']">
                        <div className="w-1 h-3 bg-[#4880FF]" />
                        Select Issues
                        <span className="text-[#4880FF] bg-[#4880FF]/10 px-1.5 py-0 rounded text-[9px] font-bold">({selectedIssues.length})</span>
                      </label>

                      <div className="space-y-1">
                        {MAG_ISSUES.map(issue => {
                          const isSel = selectedIssues.includes(issue.id);
                          const price = getIssuePrice(issue.id);
                          return (
                            <button key={issue.id} onClick={() => toggleIssue(issue.id)}
                              className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group ${isSel ? 'bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}>
                              <div className="flex items-center gap-2.5">
                                <div className={`w-3.5 h-3.5 rounded-[3px] border shrink-0 flex items-center justify-center transition-all ${isSel ? 'bg-[#4880FF] border-[#4880FF]' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                                  {isSel && (
                                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                                      <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  )}
                                </div>
                                <div>
                                  <span className="font-medium text-[12px] font-['Poppins'] text-slate-900 block">{issue.label}</span>
                                  {issue.multiplier !== 1 && (
                                    <span className={`text-[12px] ${isSel ? 'text-[#4880FF]/70' : 'text-slate-800'}`}>
                                      {issue.multiplier > 1 ? `+${Math.round((issue.multiplier-1)*100)}% premium` : `${Math.round((1-issue.multiplier)*100)}% early discount`}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <span className={`text-[12px] font-semibold font-['Poppins'] ${isSel ? 'text-[#4880FF]' : 'text-slate-800'}`}>
                                ₹{(price / 1000).toFixed(0)}k
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Deadline Info */}
                  <div className="bg-white border border-amber-200 rounded-lg px-3 py-2.5 flex items-start gap-2.5 shadow-sm">
                    <div className="p-1 rounded-md bg-amber-50 text-amber-600 mt-0.5 shrink-0"><Clock className="w-3.5 h-3.5" /></div>
                    <div>
                      <div className="text-xs font-semibold text-slate-800 mb-0.5">Booking Deadline</div>
                      <div className="text-[11px] text-slate-500">
                        {frequency === 'Weekly' ? 'Material due 5 days before publication.'
                          : frequency === 'Bi-Weekly' ? 'Material due 10 days before each bi-weekly issue.'
                          : 'Material due 15 days before publication.'}{' '}
                        Creative support available on request.
                      </div>
                    </div>
                  </div>

                  {/* Price Summary */}
                  {selectedIssues.length > 0 && (
                    <div className="bg-white rounded-xl border border-[#4880FF]/20 shadow-sm overflow-hidden relative">
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#4880FF] to-[#3870EF]" />
                      <div className="p-3 space-y-3 font-['Poppins']">
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1.5">
                          <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">{getSelectedFormatData().name}</div>
                          {isCoverFormat
                            ? <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">Fixed Position</div>
                            : <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">{MAG_PLACEMENTS.find(p => p.id === selectedPlacement)?.label || 'ROB'}</div>
                          }
                          <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
                            {selectedIssues.length} {selectedIssues.length === 1 ? 'issue' : 'issues'}
                          </div>
                        </div>
                        {/* Breakdown */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs text-slate-800">
                            <span>Base Amount</span>
                            <span className="font-medium text-[12px] text-slate-900">₹{totalBase.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-slate-800">
                            <span>GST (18%)</span>
                            <span className="font-medium text-[12px] text-slate-900">₹{gst.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                        <Separator className="bg-[#4880FF]/10" />
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Total Pay</p>
                            <p className="text-[12px] text-slate-800">Inc. of all taxes</p>
                          </div>
                          <div className="text-xl font-bold text-black tracking-tight">₹{totalPay.toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="sticky bottom-0 bg-white pt-3 pb-5 -mx-5 px-5 border-t border-border mt-3 z-10 shadow-[0_-5px_15px_-10px_rgba(0,0,0,0.1)] space-y-3">
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" className="border-slate-200 text-slate-700 hover:bg-slate-50 bg-white h-9">
                            <Plus className="w-4 h-4 mr-1.5" />
                            <span className="text-sm font-medium">Add to Budget List</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56 font-['Poppins']">
                          <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 1</DropdownMenuItem>
                          <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 2</DropdownMenuItem>
                          <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 3</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <Button size="sm" onClick={handleAddToCart}
                        disabled={selectedIssues.length === 0}
                        className="bg-[#4880FF] hover:bg-[#3870EF] text-white h-9 disabled:opacity-50">
                        <span className="text-sm font-medium">
                          Book Now • ₹{totalPay.toLocaleString('en-IN')}
                        </span>
                      </Button>
                    </div>
                    <div className="text-center">
                      <span className="text-xs text-slate-500 mr-1.5 font-['Poppins']">Need a custom Ad?</span>
                      <button onClick={() => setShowQuoteModal(true)}
                        className="text-xs font-semibold text-[#4880FF] hover:underline font-['Poppins'] hover:text-[#3870EF] transition-colors">
                        Request Quote
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Quote Modal */}
      <Dialog open={showQuoteModal} onOpenChange={setShowQuoteModal}>
        <DialogContent className="sm:max-w-[425px] font-['Poppins'] z-[9999]">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Request Custom Magazine Ad Quote</DialogTitle>
            <DialogDescription className="text-slate-500">Share your requirements for a custom magazine ad package. Our team will contact you shortly.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-slate-700" htmlFor="mag-project">Project / Film Name</label>
              <input className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4880FF]" id="mag-project" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Enter project title" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-slate-700" htmlFor="mag-req">Ad Requirements</label>
              <textarea className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4880FF] resize-none" id="mag-req" value={adRequirements} onChange={e => setAdRequirements(e.target.value)} placeholder="Describe your magazine ad needs (format, placement, number of issues, creative requirements)..." />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowQuoteModal(false)}>Cancel</Button>
            <Button onClick={handleQuoteRequest} className="bg-[#4880FF] hover:bg-[#3870EF] text-white">Send Request</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
