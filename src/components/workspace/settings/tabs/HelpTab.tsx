'use client';
// components/workspace/settings/tabs/HelpTab.tsx
// Handles: Priority Support contacts, Knowledge Base search & articles

import React, { useState } from 'react';
import { Phone, Mail, Search, ExternalLink } from 'lucide-react';

function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }
const inputCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white';

// WhatsApp Icon Component
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
    </svg>
  );
}

export default function HelpTab() {
  const [articleSearch, setArticleSearch] = useState('');

  const articles = [
    'Integration Guide: Google Ad Manager',
    'Inventory Commission & Payouts',
    'Tax Reports & Financial Auditing',
    'Multi-user Roles & Permissions',
    'Setting Up Payment Gateways',
    'Managing Campaign Approvals',
  ];

  const filtered = articles.filter(a => a.toLowerCase().includes(articleSearch.toLowerCase()));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Priority Support */}
        <div className="bg-white border border-zinc-200 shadow-sm rounded-xl flex flex-col overflow-hidden">
          <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50 space-y-1">
            <h3 className="settings-section-heading">Priority Support</h3>
            <p className="settings-section-subheading">Direct line to our dedicated agency support team.</p>
          </div>
          <div className="flex-1 px-3 py-4 space-y-1">
            {([
              { icon: Phone, label: '+1 (888) 555-0123', sub: 'Dedicated Agency Line', bgColor: 'bg-blue-50', borderColor: 'border-blue-100', iconColor: 'text-[#007FFF]', hoverBg: 'group-hover:bg-[#007FFF]', hoverBorder: 'group-hover:border-[#007FFF]', isCustom: false },
              { icon: WhatsAppIcon, label: '+1 (888) 555-0199', sub: 'WhatsApp Support', bgColor: 'bg-green-50', borderColor: 'border-green-100', iconColor: 'text-green-500', hoverBg: 'group-hover:bg-green-500', hoverBorder: 'group-hover:border-green-500', isCustom: true },
              { icon: Mail, label: 'priority@overview.media', sub: 'Guaranteed 1h response', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-100', iconColor: 'text-indigo-500', hoverBg: 'group-hover:bg-indigo-500', hoverBorder: 'group-hover:border-indigo-500', isCustom: false },
            ] as { icon: React.ElementType | typeof WhatsAppIcon; label: string; sub: string; bgColor: string; borderColor: string; iconColor: string; hoverBg: string; hoverBorder: string; isCustom: boolean }[]).map(({ icon: Icon, label, sub, bgColor, borderColor, iconColor, hoverBg, hoverBorder, isCustom }) => (
              <div key={label} className="group flex items-center gap-4 p-3 rounded-lg hover:bg-zinc-50 transition-all border border-transparent hover:border-zinc-200 cursor-pointer">
                <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0 transition-colors", bgColor, borderColor, hoverBg, hoverBorder)}>
                  <Icon className={cn(isCustom ? "h-6 w-6" : "h-5 w-5", "group-hover:text-white transition-colors", iconColor)} />
                </div>
                <div>
                  <p className="font-semibold text-base text-zinc-900">{label}</p>
                  <p className="text-zinc-500 text-xs mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="px-5 pb-5 pt-2">
            <button className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-lg shadow-sm transition-all">Submit Priority Request</button>
          </div>
        </div>

        {/* Knowledge Base */}
        <div className="bg-white border border-zinc-200 shadow-sm rounded-xl overflow-hidden">
          <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50 space-y-1">
            <h3 className="settings-section-heading">Knowledge Base</h3>
            <p className="settings-section-subheading">Quick answers to common questions.</p>
          </div>
          <div className="px-6 pt-5 pb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input value={articleSearch} onChange={e => setArticleSearch(e.target.value)} placeholder="Search help articles..." className={cn(inputCls, 'pl-9 bg-zinc-50')} />
            </div>
            <div className="space-y-2 pt-1">
              {filtered.length === 0
                ? <p className="text-sm text-zinc-400 text-center py-4">No articles match your search.</p>
                : filtered.map(article => (
                  <button key={article} className="w-full text-left p-3 rounded-lg border border-zinc-100 hover:border-[#007FFF]/30 hover:bg-blue-50/30 transition-all flex items-center justify-between group bg-white shadow-sm">
                    <span className="text-sm font-medium text-zinc-700 group-hover:text-[#007FFF] transition-colors">{article}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-zinc-300 group-hover:text-[#007FFF] transition-colors" />
                  </button>
                ))
              }
            </div>
          </div>
        </div>
      </div>

      {/* Legal footer */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 bg-white rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-zinc-50 rounded-lg border border-zinc-200">
            <svg className="h-5 w-5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
          </div>
          <div>
            <h4 className="text-sm font-bold text-zinc-900">Legal Center</h4>
            <p className="text-xs text-zinc-500">Compliance and policy documents</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2">
          {['Terms of Service', 'Privacy Policy', 'Cookie Policy', 'Acceptable Use'].map((link, i, arr) => (
            <React.Fragment key={link}>
              <button className="text-zinc-600 hover:text-[#007FFF] hover:underline font-medium text-[13px] transition-colors">{link}</button>
              {i < arr.length - 1 && <div className="h-3 w-px bg-zinc-300 hidden sm:block" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
