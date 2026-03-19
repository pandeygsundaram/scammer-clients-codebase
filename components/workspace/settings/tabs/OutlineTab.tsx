'use client';
// components/workspace/settings/tabs/OutlineTab.tsx
// Handles: Why Work With Us, Execution Process, Social Media & Online Presence,
//          Company Statistics
// All saved via patchUserAccount in accountService

import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, Plus, Trash2, AlertTriangle } from 'lucide-react';
import {
  getUserAccount, patchUserAccount, getStatisticsList,
  buildUserAccountFormData,
  type StatisticItem, type StatisticOption,
} from '@/lib/api/services/accountService';

function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }
function n(v: string | null | undefined) { return v ?? ''; }
function parseField(field: unknown): unknown[] {
  if (!field) return [];
  if (Array.isArray(field)) return field;
  if (typeof field === 'string') { try { return JSON.parse(field); } catch { return []; } }
  if (typeof field === 'object') {
    const keys = Object.keys(field as object);
    if (!keys.length) return [];
    if (keys.every(k => !isNaN(Number(k)))) return Object.values(field as object);
    return [field];
  }
  return [];
}

const inputCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white';
const selectCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF]';
const textareaCls = 'w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white resize-none';
const addBtnCls = 'w-full h-12 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200 rounded-lg';

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>{children}</div>;
}
function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="px-6 pt-6 pb-4">{children}</div>;
}
function CardContent({ children }: { children: React.ReactNode }) {
  return <div className="px-6 pb-6">{children}</div>;
}
function Sep() { return <div className="w-full h-px bg-zinc-100 my-1" />; }

type Reason = { title: string; description: string; subtitle?: string };
type Phase  = { name: string; description: string };

export default function OutlineTab() {
  const [isLoading, setIsLoading]   = useState(true);
  const [isSaving, setIsSaving]     = useState(false);
  const [loadError, setLoadError]   = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [reasons, setReasons] = useState<Reason[]>([
    { title: 'Prime Locations', subtitle: 'LOCATION', description: 'Exclusive access to high-traffic spots.' },
    { title: '24h Turnaround',  subtitle: 'SPEED',    description: 'Fastest execution in the market.' },
    { title: 'ROI Transparency',subtitle: 'VALUE',    description: 'Detailed reporting on impressions.' },
  ]);
  const [phases, setPhases] = useState<Phase[]>([
    { name: 'Planning',    description: 'Route & Vehicle Selection' },
    { name: 'Production',  description: 'High-quality Vinyl Printing' },
    { name: 'Installation',description: 'Professional Mounting' },
    { name: 'Reporting',   description: 'GPS & Photographic Proof' },
  ]);
  const [socialFields, setSocialFields] = useState({
    website: '', linkedin_page: '', instagram: '', facebook_page: '',
    twitter: '', youtube_channel: '', behance_dribbble: '', agency_showreel: '', other_link: '',
  });
  const [statistics, setStatistics]     = useState<StatisticItem[]>([]);
  const [statOptions, setStatOptions]   = useState<StatisticOption[]>([]);

  const load = useCallback(async () => {
    setIsLoading(true); setLoadError(null);
    try {
      const [data, opts] = await Promise.all([getUserAccount(), getStatisticsList()]);
      setStatOptions(opts);

      setSocialFields({
        website: n(data.website), linkedin_page: n(data.linkedin_page),
        instagram: n(data.instagram), facebook_page: n(data.facebook_page),
        twitter: n(data.twitter), youtube_channel: n(data.youtube_channel),
        behance_dribbble: n(data.behance_dribbble), agency_showreel: n(data.agency_showreel),
        other_link: n(data.other_link),
      });

      if (data.outline) {
        const ww = parseField(data.outline.work_with_us);
        if (ww.length) setReasons(ww as Reason[]);
        const ep = parseField(data.outline.execution_process);
        if (ep.length) setPhases(ep as Phase[]);
      }

      if (data.company_statistics?.length) {
        setStatistics(data.company_statistics.map((s: { id?: string; label?: string; value: string }) => {
          const uuid = s.id ?? (s as { label?: string }).label ?? '';
          const match = opts.find(o => o.id === uuid);
          return { id: uuid, name: match?.name ?? uuid, value: s.value };
        }).filter((s: { id: string }) => s.id));
      }
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load');
    } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const handleSave = async () => {
    setIsSaving(true); setSaveSuccess(false);
    try {
      const s = (v: string) => v.trim() || null;
      const flatFields: Record<string, string | null> = {
        website: s(socialFields.website), linkedin_page: s(socialFields.linkedin_page),
        instagram: s(socialFields.instagram), facebook_page: s(socialFields.facebook_page),
        twitter: s(socialFields.twitter), youtube_channel: s(socialFields.youtube_channel),
        behance_dribbble: s(socialFields.behance_dribbble), agency_showreel: s(socialFields.agency_showreel),
        other_link: s(socialFields.other_link),
      };
      const fd = buildUserAccountFormData(flatFields, {}, statistics, { work_with_us: reasons, execution_process: phases });
      await patchUserAccount(fd);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) { alert(`Save failed: ${(err as Error).message}`); }
    finally { setIsSaving(false); }
  };

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-[#007FFF]" /></div>;
  if (loadError) return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <AlertTriangle className="h-8 w-8 text-red-400" />
      <p className="text-sm text-zinc-600 font-medium">{loadError}</p>
      <button onClick={() => void load()} className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]">Retry</button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Why Work With Us */}
        <Card>
          <CardHeader>
            <h3 className="text-xl font-bold text-zinc-900">Why Work With Us?</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Highlight your agency&apso;s unique value propositions</p>
          </CardHeader>
          <CardContent>
            <Sep />
            <div className="flex flex-col gap-4 mt-4">
              {reasons.map((r, idx) => (
                <div key={idx} className="group relative p-4 rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 transition-all">
                  <div className="absolute top-3 right-3 z-10">
                    <button onClick={() => setReasons(reasons.filter((_, i) => i !== idx))} className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 pr-8">
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-zinc-600">Category</label>
                        <input value={r.subtitle || ''} onChange={e => { const a = [...reasons]; a[idx].subtitle = e.target.value; setReasons(a); }} placeholder="e.g. COST" className={inputCls} />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-zinc-600">Title</label>
                        <input value={r.title} onChange={e => { const a = [...reasons]; a[idx].title = e.target.value; setReasons(a); }} placeholder="e.g. Best Price" className={inputCls} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-zinc-600">Description</label>
                      <textarea value={r.description} onChange={e => { const a = [...reasons]; a[idx].description = e.target.value; setReasons(a); }} rows={2} className={textareaCls} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setReasons([...reasons, { title: '', description: '' }])} className={cn(addBtnCls, 'mt-4')}>
              <Plus className="w-4 h-4" /> Add New Reason
            </button>
          </CardContent>
        </Card>

        {/* Execution Process */}
        <Card>
          <CardHeader>
            <h3 className="text-xl font-bold text-zinc-900">Our Execution Process</h3>
            <p className="text-sm text-zinc-500 mt-0.5">End-to-end campaign management workflow</p>
          </CardHeader>
          <CardContent>
            <Sep />
            <div className="space-y-3 mt-4">
              {phases.map((p, idx) => (
                <div key={idx} className="group relative flex items-start gap-4 p-3 rounded-lg border border-zinc-200 bg-zinc-50/30 hover:bg-zinc-50 hover:border-zinc-300 transition-all duration-200">
                  <div className="pt-2.5 shrink-0">
                    <div className="h-6 w-6 rounded-full bg-zinc-200 flex items-center justify-center text-xs font-bold text-zinc-600">{String(idx + 1).padStart(2, '0')}</div>
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-500">Phase Name</label>
                      <input value={p.name} onChange={e => { const a = [...phases]; a[idx].name = e.target.value; setPhases(a); }} className={inputCls} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-500">Description</label>
                      <input value={p.description} onChange={e => { const a = [...phases]; a[idx].description = e.target.value; setPhases(a); }} className={inputCls} />
                    </div>
                  </div>
                  <button onClick={() => setPhases(phases.filter((_, i) => i !== idx))} className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg mt-1 shrink-0">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={() => setPhases([...phases, { name: '', description: '' }])} className={cn(addBtnCls, 'mt-4')}>
              <Plus className="h-4 w-4" /> Add New Phase
            </button>
          </CardContent>
        </Card>

        {/* Social Media */}
        <Card>
          <CardHeader>
            <h3 className="text-xl font-bold text-zinc-900">Social Media & Online Presence</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Connect your digital footprint to your agency profile.</p>
          </CardHeader>
          <CardContent>
            <Sep />
            <div className="grid grid-cols-2 gap-4 mt-4">
              {([
                ['website',       'Company Website',         'https://youragency.com'],
                ['linkedin_page', 'LinkedIn Company Page',   'LinkedIn profile URL'],
                ['instagram',     'Instagram',               '@username or profile URL'],
                ['facebook_page', 'Facebook Page',           'Page URL'],
                ['twitter',       'Twitter / X',             '@username or profile URL'],
                ['youtube_channel','YouTube Channel',        'Channel URL'],
                ['behance_dribbble','Behance / Dribbble',    'Portfolio URL'],
                ['agency_showreel','Agency Showreel',        'Vimeo or YouTube URL'],
              ] as [string, string, string][]).map(([field, label, placeholder]) => (
                <div key={field} className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">{label}</label>
                  <input value={(socialFields as Record<string, string>)[field] || ''} onChange={e => setSocialFields(prev => ({ ...prev, [field]: e.target.value }))} placeholder={placeholder} className={inputCls} />
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1.5">
              <label className="block text-sm font-medium text-zinc-700">Other Links</label>
              <input value={socialFields.other_link} onChange={e => setSocialFields(prev => ({ ...prev, other_link: e.target.value }))} placeholder="Add other relevant URLs…" className={inputCls} />
            </div>
          </CardContent>
        </Card>

        {/* Company Statistics */}
        <Card>
          <CardHeader>
            <h3 className="text-xl font-bold text-zinc-900">Company Statistics</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Key metrics displayed on your portfolio header</p>
          </CardHeader>
          <CardContent>
            <Sep />
            <div className="space-y-4 mt-4">
              {statistics.map((stat, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-4 items-end">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-zinc-700">Label</label>
                    <select value={stat.id} onChange={e => {
                      const chosen = statOptions.find(o => o.id === e.target.value);
                      const s = [...statistics]; s[idx] = { ...s[idx], id: e.target.value, name: chosen?.name ?? '' }; setStatistics(s);
                    }} className={selectCls}>
                      <option value="">Select metric…</option>
                      {statOptions.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-zinc-700">Value</label>
                    <input value={stat.value} onChange={e => { const s = [...statistics]; s[idx].value = e.target.value; setStatistics(s); }} className={inputCls} />
                  </div>
                  <button onClick={() => setStatistics(statistics.filter((_, i) => i !== idx))} className="h-9 w-9 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg mb-0.5">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button onClick={() => setStatistics([...statistics, { id: '', name: '', value: '' }])} className={addBtnCls}>
                <Plus className="h-4 w-4" /> Add New Statistic
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save bar */}
      <div className="flex items-center justify-between p-4 bg-white border border-zinc-200 rounded-xl shadow-sm sticky bottom-4">
        {saveSuccess
          ? <span className="text-sm text-emerald-600 font-medium">✓ Saved successfully</span>
          : <span />}
        <button onClick={() => void handleSave()} disabled={isSaving}
          className="h-9 px-6 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors ml-auto">
          {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}