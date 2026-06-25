'use client';
// components/workspace/settings/tabs/OutlineTab.tsx
// Handles: Outline fields (work_with_us, execution_process/fleet_inventory)
// API: Uses TanStack Query hooks for caching

import React, { useState, useEffect } from 'react';
import { Loader2, AlertTriangle, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

import {
  buildUserAccountFormData,
  type OutlineReason,
  type OutlinePhase,
  type StatisticItem,
} from '@/lib/api/services/accountService';

import { useUserAccount, useUpdateUserAccount, useStatisticsList } from '@/lib/api/hooks';

// ─── Types ────────────────────────────────────────────────────────────────────
type AccountType = 'market' | 'rental' | 'producer';

interface OutlineTabProps {
  registerSave?: (fn: () => Promise<void>) => void;
  accountType?: AccountType;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }

function parseOutlineField(field: unknown): unknown[] {
  if (!field) return [];
  if (Array.isArray(field)) return field;
  if (typeof field === 'string') { try { return JSON.parse(field); } catch { return []; } }
  if (typeof field === 'object') {
    const keys = Object.keys(field as object);
    if (keys.length === 0) return [];
    if (keys.every(k => !isNaN(Number(k)))) return Object.values(field as object);
    return [field];
  }
  return [];
}

const inputCls = 'w-full h-10 px-3 text-sm rounded-lg border border-zinc-200 bg-white shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#007FFF] focus:border-transparent';
const textareaCls = 'w-full px-3 py-2.5 text-sm rounded-lg border border-zinc-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#007FFF] focus:border-transparent resize-none';

// ─── Micro UI ─────────────────────────────────────────────────────────────────
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>{children}</div>;
}

function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="px-6 pt-6 pb-4">{children}</div>;
}

function CardContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-6 pb-6', className)}>{children}</div>;
}

// ─── OutlineTab ───────────────────────────────────────────────────────────────
export default function OutlineTab({ registerSave, accountType = 'market' }: OutlineTabProps) {
  // Use TanStack Query hooks for data fetching
  const { data: userData, isLoading: isLoadingUser, error: userError } = useUserAccount();
  const { data: statisticOptions = [], isLoading: isLoadingStats } = useStatisticsList();
  const { mutate: updateAccount, isPending: isSaving } = useUpdateUserAccount();

  // Local state for form editing
  const [reasons, setReasons] = useState<OutlineReason[]>([{ title: '', description: '' }]);
  const [phases, setPhases] = useState<OutlinePhase[]>([{ title: '', description: '' }]);

  const [statistics, setStatistics] = useState<StatisticItem[]>([{ id: '', name: '', value: '' }]);

  const [socialMedia, setSocialMedia] = useState({
    website: '',
    linkedin_page: '',
    instagram: '',
    facebook_page: '',
    twitter: '',
    youtube_channel: '',
    behance_dribbble: '',
    agency_showreel: '',
    other_link: '',
  });

  // Sync server data to form state when data loads
  useEffect(() => {
    if (!userData) return;

    // Load outline data - API returns 'profile_out_line' not 'outline'
    const outlineData = userData.outline || (userData as any).profile_out_line;
    
    if (outlineData) {
      // Load "Why Work With Us" - same for all account types
      const ww = parseOutlineField(outlineData.work_with_us);
      if (ww.length) {
        setReasons(ww as OutlineReason[]);
      } else {
        // Clear stale state when backend returns empty
        setReasons([{ title: '', description: '' }]);
      }
      
      // Load process/inventory based on account type
      // Market: execution_process
      // Rental/Producer: fleet_inventory
      const processField = accountType === 'market' ? 'execution_process' : 'fleet_inventory';
      const ep = parseOutlineField((outlineData as any)[processField]);
      if (ep.length) {
        setPhases(ep as OutlinePhase[]);
      } else {
        // Clear stale state when backend returns empty
        setPhases([{ title: '', description: '' }]);
      }
    } else {
      // No outline data at all - reset to defaults
      setReasons([{ title: '', description: '' }]);
      setPhases([{ title: '', description: '' }]);
    }

    // Load company statistics - handle nested label structure
    if (userData.company_statistics?.length) {
      const validStats = userData.company_statistics
        .map((s: any) => {
          let labelId: string;
          let labelName: string;
          
          if (typeof s.label === 'object' && s.label !== null) {
            labelId = s.label.id;
            labelName = s.label.name;
          } else if (typeof s.label === 'string') {
            labelId = s.label;
            const match = statisticOptions.find(o => o.id === labelId);
            labelName = match?.name ?? labelId;
          } else {
            labelId = s.id ?? '';
            const match = statisticOptions.find(o => o.id === labelId);
            labelName = match?.name ?? labelId;
          }
          
          const match = statisticOptions.find(o => o.id === labelId);
          if (!match) {
            return null;
          }
          
          return { id: labelId, name: labelName, value: s.value };
        })
        .filter((s): s is StatisticItem => s !== null && !!s.id && !!s.value);
      
      setStatistics(validStats);
    } else {
      // CRITICAL: Clear stale state when backend returns no statistics
      // This prevents previously loaded statistics from remaining visible
      setStatistics([{ id: '', name: '', value: '' }]);
    }

    // Load social media
    setSocialMedia({
      website: userData.website ?? '',
      linkedin_page: userData.linkedin_page ?? '',
      instagram: userData.instagram ?? '',
      facebook_page: userData.facebook_page ?? '',
      twitter: userData.twitter ?? '',
      youtube_channel: userData.youtube_channel ?? '',
      behance_dribbble: userData.behance_dribbble ?? '',
      agency_showreel: userData.agency_showreel ?? '',
      other_link: userData.other_link ?? '',
    });
  }, [userData, statisticOptions, accountType]);

  // ── Save data ──────────────────────────────────────────────────────────────
  const handleSave = async () => {
    // Prepare outline data based on account type
    // Always pass keys explicitly so buildUserAccountFormData knows to send [] when empty
    const outlineData: {
      work_with_us: OutlineReason[];
      execution_process?: OutlinePhase[];
      fleet_inventory?: OutlinePhase[];
    } = { work_with_us: reasons };
    
    if (accountType === 'market') {
      outlineData.execution_process = phases;
    } else {
      outlineData.fleet_inventory = phases;
    }

    // Prepare social media fields
    const s = (v: string) => v.trim() || null;
    const flatFields: Record<string, string | null> = {
      website: s(socialMedia.website),
      linkedin_page: s(socialMedia.linkedin_page),
      instagram: s(socialMedia.instagram),
      facebook_page: s(socialMedia.facebook_page),
      twitter: s(socialMedia.twitter),
      youtube_channel: s(socialMedia.youtube_channel),
      behance_dribbble: s(socialMedia.behance_dribbble),
      agency_showreel: s(socialMedia.agency_showreel),
      other_link: s(socialMedia.other_link),
    };
    
    const fd = buildUserAccountFormData(
      flatFields,
      {}, // No billing
      statistics,
      [], // No payment gateways
      outlineData,
      null // No image
    );
    
    // Use mutation hook instead of direct API call
    return new Promise<void>((resolve, reject) => {
      updateAccount(fd, {
        onSuccess: (result) => {
          resolve();
        },
        onError: (err) => {
          toast.error(`Save failed: ${(err as Error).message}`);
          reject(err);
        },
      });
    });
  };

  // Register with parent shell
  useEffect(() => { if (registerSave) registerSave(handleSave); });

  // ── Handlers ───────────────────────────────────────────────────────────────
  const addReason = () => {
    setReasons([...reasons, { title: '', subtitle: '', description: '' }]);
  };

  const updateReason = (idx: number, field: keyof OutlineReason, value: string) => {
    const updated = [...reasons];
    updated[idx] = { ...updated[idx], [field]: value };
    setReasons(updated);
  };

  const deleteReason = (idx: number) => {
    setReasons(reasons.filter((_, i) => i !== idx));
  };

  const addPhase = () => {
    setPhases([...phases, { title: '', description: '' }]);
  };

  const updatePhase = (idx: number, field: keyof OutlinePhase, value: string) => {
    const updated = [...phases];
    updated[idx] = { ...updated[idx], [field]: value };
    setPhases(updated);
  };

  const deletePhase = (idx: number) => {
    setPhases(phases.filter((_, i) => i !== idx));
  };

  const addStatistic = () => {
    // Allow adding statistics even without predefined options
    const defaultId = statisticOptions.length > 0 ? statisticOptions[0].id : '';
    const defaultName = statisticOptions.length > 0 ? statisticOptions[0].name : '';
    setStatistics([...statistics, { id: defaultId, name: defaultName, value: '' }]);
  };

  const updateStatistic = (idx: number, field: 'id' | 'value', value: string) => {
    const updated = [...statistics];
    if (field === 'id') {
      // Check for duplicates (same label already exists)
      const isDuplicate = statistics.some((stat, i) => i !== idx && stat.id === value);
      if (isDuplicate) {
        toast.error('This statistic label is already added. Please choose a different one.');
        return;
      }
      const option = statisticOptions.find(o => o.id === value);
      updated[idx] = { id: value, name: option?.name ?? value, value: updated[idx].value };
    } else {
      updated[idx] = { ...updated[idx], value };
    }
    setStatistics(updated);
  };

  const deleteStatistic = (idx: number) => {
    setStatistics(statistics.filter((_, i) => i !== idx));
  };

  const updateSocialMedia = (field: keyof typeof socialMedia, value: string) => {
    setSocialMedia(prev => ({ ...prev, [field]: value }));
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  const isLoading = isLoadingUser || isLoadingStats;
  const loadError = userError?.message || null;

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="h-7 w-7 animate-spin text-[#007FFF]" />
    </div>
  );

  if (loadError) return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <AlertTriangle className="h-8 w-8 text-red-400" />
      <p className="text-sm text-zinc-600 font-medium">Failed to load outline</p>
      <p className="text-xs text-zinc-400">{loadError}</p>
      <button 
        onClick={() => window.location.reload()}
        className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]"
      >
        Retry
      </button>
    </div>
  );

  const processTitle = accountType === 'market' ? 'Our Execution Process' : 'Our Fleet & Inventory';
  const processSubtitle = accountType === 'market' 
    ? 'End-to-end campaign management workflow' 
    : 'Comprehensive Production support infrastructure.';

  return (
    <div className="space-y-6">
      {/* Desktop: 2 columns, Mobile: Single column with specific order */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Why Work With Us - Shows first on mobile and desktop left */}
        <Card className="h-[600px] flex flex-col">
          <CardHeader>
            <div className="settings-section-header">
              <h3 className="settings-section-heading">Why Work With Us?</h3>
              <p className="settings-section-subheading">Highlight your agency's unique value propositions</p>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-4">
            {reasons.map((reason, idx) => (
              <div key={idx} className="p-4 border border-zinc-200 rounded-lg bg-white space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-600">Category</label>
                    <input
                      value={reason.subtitle || ''}
                      onChange={(e) => updateReason(idx, 'subtitle', e.target.value)}
                      placeholder="e.g. COST"
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-medium text-zinc-600">Title</label>
                      <button
                        onClick={() => deleteReason(idx)}
                        className="text-zinc-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      value={reason.title}
                      onChange={(e) => updateReason(idx, 'title', e.target.value)}
                      placeholder="Prime Locations"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-600">Description</label>
                  <textarea
                    value={reason.description}
                    onChange={(e) => updateReason(idx, 'description', e.target.value)}
                    placeholder="Enter a description..."
                    rows={2}
                    className={textareaCls}
                  />
                </div>
              </div>
            ))}
            <button
              onClick={addReason}
              className="w-full h-10 flex items-center justify-center gap-2 text-sm font-medium text-zinc-600 border border-dashed border-zinc-300 rounded-lg hover:border-[#007FFF] hover:text-[#007FFF] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add New Reason
            </button>
          </CardContent>
        </Card>

        {/* Execution Process / Fleet & Inventory - Shows second on mobile, desktop right */}
        <Card className="h-[600px] flex flex-col">
          <CardHeader>
            <div className="settings-section-header">
              <h3 className="settings-section-heading">{processTitle}</h3>
              <p className="settings-section-subheading">{processSubtitle}</p>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-4">
            {accountType === 'market' ? (
              /* Execution Process — Phase Name + Description only */
              <>
                {phases.map((phase, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-4 border border-zinc-200 rounded-lg bg-white">
                    {/* Numbered Badge */}
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-zinc-100 border border-zinc-200 text-sm font-semibold text-zinc-600 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </div>

                    {/* Phase Name and Description */}
                    <div className="flex-1 grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-zinc-600">Phase Name</label>
                        <input
                          value={phase.title}
                          onChange={(e) => updatePhase(idx, 'title', e.target.value)}
                          placeholder="Planning"
                          className={inputCls}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-zinc-600">Description</label>
                        <input
                          value={phase.description}
                          onChange={(e) => updatePhase(idx, 'description', e.target.value)}
                          placeholder="Route & Vehicle Selection"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => deletePhase(idx)}
                      className="text-zinc-400 hover:text-red-600 transition-colors shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addPhase}
                  className="w-full h-10 flex items-center justify-center gap-2 text-sm font-medium text-zinc-600 border border-dashed border-zinc-300 rounded-lg hover:border-[#007FFF] hover:text-[#007FFF] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add New Phase
                </button>
              </>
            ) : (
              /* Fleet & Inventory — same layout as Why Work With Us (Category + Title + Description) */
              <>
                {phases.map((item, idx) => (
                  <div key={idx} className="p-4 border border-zinc-200 rounded-lg bg-white space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-zinc-600">Category</label>
                        <input
                          value={(item as any).subtitle || ''}
                          onChange={(e) => {
                            const updated = [...phases];
                            updated[idx] = { ...updated[idx], subtitle: e.target.value } as any;
                            setPhases(updated);
                          }}
                          placeholder="e.g. VEHICLE"
                          className={inputCls}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-medium text-zinc-600">Title</label>
                          <button
                            onClick={() => deletePhase(idx)}
                            className="text-zinc-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <input
                          value={item.title}
                          onChange={(e) => {
                            const updated = [...phases];
                            updated[idx] = { ...updated[idx], title: e.target.value };
                            setPhases(updated);
                          }}
                          placeholder="Camera Fleet"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-600">Description</label>
                      <textarea
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...phases];
                          updated[idx] = { ...updated[idx], description: e.target.value };
                          setPhases(updated);
                        }}
                        placeholder="Enter a description..."
                        rows={2}
                        className={textareaCls}
                      />
                    </div>
                  </div>
                ))}
                <button
                  onClick={() => setPhases(prev => [...prev, { title: '', description: '', subtitle: '' } as any])}
                  className="w-full h-10 flex items-center justify-center gap-2 text-sm font-medium text-zinc-600 border border-dashed border-zinc-300 rounded-lg hover:border-[#007FFF] hover:text-[#007FFF] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add New Item
                </button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Second Row - Full width on mobile, 2 columns on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Social Media & Online Presence - Shows third on mobile */}
        <Card className="h-[520px] flex flex-col">
          <CardHeader>
            <div className="settings-section-header">
              <h3 className="settings-section-heading">Social Media & Online Presence</h3>
              <p className="settings-section-subheading">Connect your digital footprint to your agency profile.</p>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">Company Website</label>
                <input
                  value={socialMedia.website}
                  onChange={(e) => updateSocialMedia('website', e.target.value)}
                  placeholder="https://youragency.com"
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">LinkedIn Company Page</label>
                <input
                  value={socialMedia.linkedin_page}
                  onChange={(e) => updateSocialMedia('linkedin_page', e.target.value)}
                  placeholder="LinkedIn profile URL"
                  className={inputCls}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">Instagram</label>
                <input
                  value={socialMedia.instagram}
                  onChange={(e) => updateSocialMedia('instagram', e.target.value)}
                  placeholder="@username or profile URL"
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">Facebook Page</label>
                <input
                  value={socialMedia.facebook_page}
                  onChange={(e) => updateSocialMedia('facebook_page', e.target.value)}
                  placeholder="Page URL"
                  className={inputCls}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">Twitter / X</label>
                <input
                  value={socialMedia.twitter}
                  onChange={(e) => updateSocialMedia('twitter', e.target.value)}
                  placeholder="@username or profile URL"
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">YouTube Channel</label>
                <input
                  value={socialMedia.youtube_channel}
                  onChange={(e) => updateSocialMedia('youtube_channel', e.target.value)}
                  placeholder="Channel URL"
                  className={inputCls}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">Behance / Dribbble</label>
                <input
                  value={socialMedia.behance_dribbble}
                  onChange={(e) => updateSocialMedia('behance_dribbble', e.target.value)}
                  placeholder="Portfolio URL"
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-600">Agency Showreel</label>
                <input
                  value={socialMedia.agency_showreel}
                  onChange={(e) => updateSocialMedia('agency_showreel', e.target.value)}
                  placeholder="Vimeo or YouTube URL"
                  className={inputCls}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-600">Other Links (Clutch, Glassdoor, etc.)</label>
              <input
                value={socialMedia.other_link}
                onChange={(e) => updateSocialMedia('other_link', e.target.value)}
                placeholder="Add other relevant URLs..."
                className={inputCls}
              />
            </div>
          </CardContent>
        </Card>

        {/* Company Statistics - Shows fourth on mobile, matches Social Media height */}
        <Card className="h-[520px] flex flex-col">
          <CardHeader>
            <div className="settings-section-header">
              <h3 className="settings-section-heading">Company Statistics</h3>
              <p className="settings-section-subheading">Key metrics displayed on your portfolio header</p>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-3">
            {statisticOptions.length === 0 && (
              <div className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg p-3">
                ⚠️ Loading statistics options... If this persists, check the API response.
              </div>
            )}
            {statistics.map((stat, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-3 p-3 border border-zinc-200 rounded-lg bg-white">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-600">Label</label>
                  <select
                    value={stat.id}
                    onChange={(e) => updateStatistic(idx, 'id', e.target.value)}
                    className={inputCls}
                    disabled={statisticOptions.length === 0}
                  >
                    <option value="">
                      {statisticOptions.length === 0 ? 'Loading options...' : 'Select a label...'}
                    </option>
                    {statisticOptions.map(opt => (
                      <option key={opt.id} value={opt.id}>{opt.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-zinc-600">Value</label>
                    <button
                      onClick={() => deleteStatistic(idx)}
                      className="text-zinc-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    value={stat.value}
                    onChange={(e) => updateStatistic(idx, 'value', e.target.value)}
                    placeholder="500+"
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
            <button
              onClick={addStatistic}
              className="w-full h-10 flex items-center justify-center gap-2 text-sm font-medium text-zinc-600 border border-dashed border-zinc-300 rounded-lg hover:border-[#007FFF] hover:text-[#007FFF] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add New Statistic
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
