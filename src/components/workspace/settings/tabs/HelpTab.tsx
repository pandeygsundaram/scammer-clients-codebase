'use client';
// components/workspace/settings/tabs/HelpTab.tsx
// Handles: Priority Support contacts, Knowledge Base search & articles

import React, { useState } from 'react';
import { Phone, Mail, Search, ExternalLink } from 'lucide-react';

function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }
const inputCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white';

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
          <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50">
            <h3 className="text-xl font-bold text-zinc-900">Priority Support</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Direct line to our dedicated agency support team.</p>
          </div>
          <div className="flex-1 px-3 py-4 space-y-1">
            {([
              { icon: Phone, label: '+1 (888) 555-0123', sub: 'Dedicated Agency Line' },
              { icon: Mail,  label: 'priority@overview.media', sub: 'Guaranteed 1h response' },
            ] as { icon: React.ElementType; label: string; sub: string }[]).map(({ icon: Icon, label, sub }) => (
              <div key={label} className="group flex items-center gap-4 p-3 rounded-lg hover:bg-zinc-50 transition-all border border-transparent hover:border-zinc-200 cursor-pointer">
                <div className="h-10 w-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 group-hover:bg-[#007FFF] group-hover:border-[#007FFF] transition-colors">
                  <Icon className="h-5 w-5 text-[#007FFF] group-hover:text-white transition-colors" />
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
          <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50">
            <h3 className="text-xl font-bold text-zinc-900">Knowledge Base</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Quick answers to common questions.</p>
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
