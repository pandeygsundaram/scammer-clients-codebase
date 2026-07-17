'use client';

import React from 'react';
import Image from 'next/image';
import { Pencil, X } from 'lucide-react';
import { PROJECT_COLORS } from '@/lib/constants/projectColors';

type BlockType = 'scene' | 'action' | 'character' | 'parenthetical' | 'dialogue' | 'transition' | 'general';

type Revision = {
    id: string;
    version: number;
    note?: string;
    color?: string;
    created_at?: string;
    updated_at?: string;
};

type EditorShellProps = {
    children?: React.ReactNode;
    topBanner?: React.ReactNode;
    screenName?: string;
    onSave?: () => Promise<void> | void;
    isSaving?: boolean;
    onToggleRevisions?: () => void;
    revisionsOpen?: boolean;
    revisions?: (Revision | Record<string, unknown>)[] | null;
    loadingRevisions?: boolean;
    onLoadRevision?: (rev: Revision | Record<string, unknown>) => void;
    onRequestDownload?: (opts: { includeHeader?: boolean; includeFooter?: boolean; includeWatermark?: boolean; includeTitlePage?: boolean }) => void;
    onSync?: () => void;
    onRevisionAction?: (action: 'rename' | 'duplicate' | 'remove', revisionId: string) => void;
    syncNameOpen?: boolean;
    onSyncNameClose?: () => void;
    onSyncNameConfirm?: (name: string, color: string | null) => void;
};

export const EditorShell = ({
    children,
    topBanner,
    activeBlockType,
    onBlockTypeChange,
    screenName,
    onSave,
    isSaving,
    lastSavedAt,
    onToggleRevisions,
    revisionsOpen,
    revisions,
    loadingRevisions,
    onLoadRevision,
    onRequestDownload,
    onRevisionAction,
    onRenumber,
    onAutosaveSettings,
    onImportScreenplay,
    locked,
    onToggleLock,
    onSync,
    currentRevisionId,
    syncNameOpen,
    onSyncNameClose,
    onSyncNameConfirm,
}: EditorShellProps & {
    activeBlockType: BlockType;
    onBlockTypeChange: (type: BlockType) => void;
    onRenumber?: () => void;
    onAutosaveSettings?: () => void;
    onImportScreenplay?: () => void;
    locked?: boolean;
    onToggleLock?: () => void;
    currentRevisionId?: string | null;
    lastSavedAt?: number | null;
}) => {
    // Sync name/color modal state
    const [syncName, setSyncName] = React.useState('');
    const [syncColor, setSyncColor] = React.useState<string | null>(null);
    
    // Reset sync name/color when modal opens
    React.useEffect(() => {
        if (syncNameOpen) {
            setSyncName('');
            setSyncColor(null);
        }
    }, [syncNameOpen]);
    // absolute date-time formatter, e.g. "Aug 11 @ 7:35pm"
    function formatDateTime(dateInput?: string | number | Date | null) {
        if (!dateInput) return '';
        const date = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
        if (isNaN(date.getTime())) return '';
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        let h = date.getHours();
        const ampm = h >= 12 ? 'pm' : 'am';
        h = h % 12 || 12;
        const mm = String(date.getMinutes()).padStart(2, '0');
        return `${months[date.getMonth()]} ${date.getDate()} @ ${h}:${mm}${ampm}`;
    }

    // clock-only formatter, e.g. "5:33pm"
    function formatClock(dateInput?: string | number | Date | null) {
        if (!dateInput) return '';
        const date = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
        if (isNaN(date.getTime())) return '';
        let h = date.getHours();
        const ampm = h >= 12 ? 'pm' : 'am';
        h = h % 12 || 12;
        const mm = String(date.getMinutes()).padStart(2, '0');
        return `${h}:${mm}${ampm}`;
    }

    const RevisionListItem = ({ revision, screenName, onLoadRevision, onRevisionAction, active }: { revision: Revision | Record<string, unknown>; screenName?: string; onLoadRevision?: (rev: Revision | Record<string, unknown>) => void; onRevisionAction?: (action: 'rename' | 'duplicate' | 'remove', revisionId: string) => void; active?: boolean }) => {
        // Type guard for revision
        const rev = revision as Revision;

        const [open, setOpen] = React.useState(false);
        const ref = React.useRef<HTMLDivElement | null>(null);

        React.useEffect(() => {
            function onDocClick(e: MouseEvent) {
                if (!ref.current) return;
                if (!ref.current.contains(e.target as Node)) {
                    setOpen(false);
                }
            }
            document.addEventListener('click', onDocClick);
            return () => document.removeEventListener('click', onDocClick);
        }, []);

        return (
            <li className={`px-2 py-1 rounded-xl cursor-pointer transition-colors ${active ? 'bg-blue-50' : 'bg-white hover:bg-gray-50'}`}>
                <div className="flex items-center gap-3 flex-row">
                    <div className="flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center bg-blue-50" style={rev.color ? { background: rev.color } : {}}>
                        <span className={`${rev.color ? 'text-white' : 'text-blue-600'} font-bold text-lg`}>V{rev.version}</span>
                    </div>
                    <div className="flex-1 min-w-0" onClick={() => onLoadRevision?.(revision)}>
                        {/* Custom revision notes win; the auto first-revision
                            note ("Initial") and empty notes fall back to the
                            screenplay name so the list matches the header. */}
                        <div className="text-[13px] font-semibold text-gray-900 truncate leading-tight">{rev.note && rev.note !== 'Initial' ? rev.note : (screenName || 'Untitled screenplay')}</div>
                        {rev.updated_at ? (
                            <div className="text-xs italic text-blue-500 truncate mt-0.5">
                                {active ? '*Most recent sync · ' : ''}{formatDateTime(rev.updated_at)}
                            </div>
                        ) : null}
                    </div>
                    <div className="relative shrink-0" ref={ref}>
                        <button onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }} className="text-xs text-gray-400 cursor-pointer hover:bg-gray-100 rounded-full p-1.5">
                            <img src="/3.svg" alt="Options" width={18} height={18} />
                        </button>
                        {open && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded shadow-lg border z-10">
                                <button onClick={(e) => { e.stopPropagation(); onRevisionAction?.('rename', rev.id); setOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2"> <img src="/script/write.svg" alt="write" className="w-4 h-4" /> Rename</button>
                                <button onClick={(e) => { e.stopPropagation(); onRevisionAction?.('duplicate', rev.id); setOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2"> <img src="/script/duplicate.svg" alt="dup" className="w-4 h-4" /> Duplicate</button>
                                <button onClick={(e) => { e.stopPropagation(); onRevisionAction?.('remove', rev.id); setOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2"> <img src="/script/delete.svg" alt="del" className="w-4 h-4" /> Remove</button>
                            </div>
                        )}
                    </div>
                </div>
            </li>
        );
    };
    const [dotsOpen, setDotsOpen] = React.useState(false);
    const dotsRef = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        function onDocDown(e: MouseEvent) {
            const el = dotsRef.current;
            if (!el) return;
            if (!el.contains(e.target as Node)) {
                setDotsOpen(false);
            }
        }
        if (dotsOpen) document.addEventListener('mousedown', onDocDown);
        return () => document.removeEventListener('mousedown', onDocDown);
    }, [dotsOpen]);
    const [downloadOpen, setDownloadOpen] = React.useState(false);
    const [includeHeader, setIncludeHeader] = React.useState(true);
    const [includeFooter, setIncludeFooter] = React.useState(true);
    const [includeWatermark, setIncludeWatermark] = React.useState(false);
    const [includeTitlePage, setIncludeTitlePage] = React.useState(false);

    // Shared Screenplay Revisions content - rendered both as the inline secondary
    // nav (md+) and as the mobile overlay drawer.
    const revisionsBody = (
        <>
            {/* {screenName ? <div className="text-sm font-semibold text-gray-900 truncate mb-0.5">{screenName}</div> : null} */}
            <div className="text-md font-bold mb-3">Screenplay Revisions</div>
            {loadingRevisions ? (
                <div className="text-xs text-gray-500">Loading…</div>
            ) : (
                <ul className="space-y-3 my-2">
                    {revisions && revisions.length ? (
                        revisions.map((r) => {
                            const rev = r as Revision;
                            return (
                                <RevisionListItem key={rev.id}
                                    revision={r}
                                    screenName={screenName}
                                    onLoadRevision={onLoadRevision}
                                    onRevisionAction={onRevisionAction}
                                    active={currentRevisionId === rev.id}
                                />
                            );
                        })
                    ) : (
                        <li className="text-xs text-gray-500">No revisions</li>
                    )}
                </ul>
            )}
        </>
    );

    return (
        <div className="flex flex-1 h-full bg-[#f6f7fb]">
            {/* Main Editor Area */}
            <div className="flex-1 flex flex-col min-w-0 relative">
                {/* Top Bar */}
                <div className="sticky top-0 z-30 h-16 bg-white border-t border-gray-200 flex items-center gap-2 px-3 sm:px-6">
                    {/* Left: screenplay name and save icon. flex-1 (balanced with the
                        right section) so the center block stays centered and does NOT
                        shift when the revision title changes width. */}

                    <div className="flex items-center gap-2 sm:space-x-3 flex-1 min-w-0">

                        {/* revision sidebar toggle button */}
                        <button className='cursor-pointer p-1 rounded-md transition-all duration-200 hover:bg-gray-100' onClick={() => onToggleRevisions?.()} aria-pressed={revisionsOpen}>
                            <Image src="/script/toggle.svg" alt="Character" width={20} height={20} />
                        </button>
                        {/* show the current screenplay name + version being edited.
                            The screenplay title is the header - the per-revision
                            note (e.g. the auto-created "Initial") only labels the
                            version in the revisions list, not this title. */}
                        {(() => {
                            const currentRev = (currentRevisionId && revisions)
                                ? (revisions.find((r: any) => r.id === currentRevisionId) as Revision | undefined)
                                : undefined;
                            const title = screenName || currentRev?.note || 'Untitled screenplay';
                            return (
                                <div className="flex flex-col min-w-0 leading-tight">
                                    <span className="font-medium text-base sm:text-lg text-gray-900 truncate max-w-[22vw] lg:max-w-xs">{title}</span>
                                    {currentRev ? <span className="text-xs text-gray-400">Version {currentRev.version}</span> : null}
                                </div>
                            );
                        })()}
                        {/* save button here - always enabled so user can click anytime */}
                        <button
                            className="flex items-center gap-2 cursor-pointer p-1 rounded-md transition-all duration-200 hover:bg-gray-100"
                            onClick={async () => { if (typeof onSave === 'function') await onSave(); }}
                        >
                            {isSaving ? (
                                <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                                </svg>
                            ) : (
                                <Image src="/script/save.svg" alt="Character" width={24} height={24} />
                            )}
                            {/* last-saved timestamp, StudioBinder-style "Save @ 5:33pm".
                                Hidden until there's room so it never overlaps the
                                block-type icons on smaller screens. */}
                            <span className="hidden xl:inline text-xs text-gray-400 whitespace-nowrap">
                                {isSaving ? 'Saving…' : (lastSavedAt ? `Saved @ ${formatClock(lastSavedAt)}` : 'Save')}
                            </span>
                        </button>

                        {/* vertical divider separating the title/save block from the rest */}
                        <div className="h-8 w-px bg-gray-200 shrink-0" aria-hidden="true" />

                    </div>
                    {/* Center: block type icons. Gaps scale with width so the
                        strip stays compact on smaller screens and doesn't crowd
                        the title / Sync controls. */}
                    <div className="flex items-center gap-0.5 md:gap-2 lg:gap-4 xl:space-x-6 shrink-0">
                        {['scene', 'action', 'character', 'dialogue', 'parenthetical', 'transition', 'general'].map((type) => (
                            <button
                                key={type}
                                onClick={() => onBlockTypeChange(type as BlockType)}
                                className={`relative flex items-center justify-center p-1.5 cursor-pointer rounded-lg transition-colors duration-150 ${activeBlockType === type ? 'bg-blue-50' : 'hover:bg-gray-100'}`}
                                onMouseEnter={(e) => {
                                    const tooltip = document.createElement('div');
                                    tooltip.className = 'absolute top-full mt-2 px-2 py-1 bg-white border rounded shadow-lg text-xs text-gray-800';
                                    tooltip.innerHTML = `${type.charAt(0).toUpperCase() + type.slice(1)} <br> ⌥+${type.charAt(0).toUpperCase()}`;
                                    e.currentTarget.appendChild(tooltip);
                                }}
                                onMouseLeave={(e) => {
                                    const tooltip = e.currentTarget.querySelector('div');
                                    if (tooltip) e.currentTarget.removeChild(tooltip);
                                }}
                            >
                                <Image
                                    src={`/script/${type.charAt(0)}.svg`}
                                    alt={type.charAt(0).toUpperCase() + type.slice(1)}
                                    width={28}
                                    height={28}
                                    className={activeBlockType === type ? 'opacity-100' : 'opacity-60'}
                                />
                            </button>
                        ))}

                        <button onClick={() => onToggleLock?.()} aria-pressed={locked} className="cursor-pointer flex flex-col items-center space-y-1 hover:opacity-80 p-1 rounded">
                            <Image src={locked ? '/script/l.svg' : '/script/unlock.svg'} alt={locked ? 'Lock' : 'Unlock'} width={28} height={28} />
                        </button>
                    </div>

                    {/* Right: sync and other controls. flex-1 + justify-end balances
                        the left section so the center block stays centered.
                        `min-w-0` lets it yield when width is tight. */}
                    <div className="flex items-center gap-2 sm:space-x-4 flex-1 min-w-0 justify-end">


                        <button onClick={() => onSync?.()}

                            className="bg-blue-500 text-white pl-3 lg:pl-4 pr-1 py-0.5 rounded-xl flex items-center gap-2 hover:bg-blue-400 cursor-pointer transition-all duration-200 shrink-0"
                        >
                            <span className="hidden lg:inline font-semibold text-sm whitespace-nowrap">Sync Project</span>
                            <div className="m-0.5 bg-[#458df9c5] rounded-xl w-8 h-8 lg:w-10 lg:h-10 flex items-center justify-center text-lg font-bold">
                                <span className="-mt-0.5 text-white ">
                                    <Image src="/script/sync.svg" alt="Sync" width={22} height={22} />
                                </span>
                            </div>

                        </button>
                        {/* <button className="bg-blue-50 rounded-lg p-2"><Image src="/script/sy.svg" alt="Sync" width={22} height={22} /></button> */}
                        <div className="relative" ref={dotsRef}>
                            <button onClick={() => setDotsOpen(v => !v)} className="cursor-pointer bg-blue-50 rounded-lg p-2 flex items-center justify-center h-10"><Image src="/script/vc.svg" alt="Menu" width={22} height={22} /></button>
                            {dotsOpen && (
                                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-gray-100 py-2">
                                    <button onClick={() => { setDotsOpen(false); setDownloadOpen(true); }} className="cursor-pointer w-full text-left px-5 py-3 hover:bg-gray-50 flex items-center gap-4 transition-colors">
                                        <img src="/icons/download.svg" alt="download" className="w-6 h-6 shrink-0" />
                                        <span className="text-[15px] text-gray-800">Download PDF</span>
                                    </button>
                                    <button onClick={() => { setDotsOpen(false); typeof onRenumber === 'function' && onRenumber(); }} className="cursor-pointer w-full text-left px-5 py-3 hover:bg-gray-50 flex items-center gap-4 transition-colors">
                                        <img src="/icons/renumber.svg" alt="renumber" className="w-6 h-6 shrink-0" />
                                        <span className="text-[15px] text-gray-800">Renumber</span>
                                    </button>
                                    <button onClick={() => { setDotsOpen(false); typeof onAutosaveSettings === 'function' && onAutosaveSettings(); }} className="cursor-pointer w-full text-left px-5 py-3 hover:bg-gray-50 flex items-center gap-4 transition-colors">
                                        <img src="/icons/save.svg" alt="autosave" className="w-6 h-6 shrink-0" />
                                        <span className="text-[15px] text-gray-800">Autosave Settings</span>
                                    </button>
                                    <button onClick={() => { setDotsOpen(false); typeof onImportScreenplay === 'function' && onImportScreenplay(); }} className="cursor-pointer w-full text-left px-5 py-3 hover:bg-gray-50 flex items-center gap-4 transition-colors">
                                        <img src="/icons/import.svg" alt="import" className="w-6 h-6 shrink-0" />
                                        <span className="text-[15px] text-gray-800">Import Screenplay</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Top banner area (renders under the top bar, outside the white editor canvas).
                    Reserve vertical space to avoid layout shift when banner appears. */}
                <div className="px-6 pt-10 min-h-[65px] relative mt-2">
                    {/* absolute-position banner so it doesn't push content when it appears/disappears */}
                    <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
                        <div className="w-full flex justify-center pointer-events-auto">
                            {topBanner ? topBanner : null}
                        </div>
                    </div>
                </div>

                {/* Editor Content - the script "page" is centered in the full editor
                    width and is NOT affected by the revisions nav, so it never moves
                    when the nav is toggled. */}
                <div className="flex-1 min-w-0 overflow-auto py-4 sm:py-8 px-2 sm:px-4 flex justify-center">
                    <div className="w-full max-w-[860px] min-h-[1100px] px-3 sm:px-8 py-10 sm:py-20 bg-white rounded-sm shadow-sm">
                        {children}
                    </div>
                </div>

                {/* Revisions secondary nav - overlays the left gutter starting right
                    below the toolbar (md+). Being an overlay means it doesn't push or
                    recenter the script page. */}
                {revisionsOpen ? (
                    <aside className="mt-[2px] hidden md:flex absolute top-16 left-0 bottom-0 w-72 z-20 flex-col border-r border-gray-200 bg-white overflow-auto p-4 shadow-sm">
                        {revisionsBody}
                    </aside>
                ) : null}

                {/* Small screens: revisions as an overlay drawer below the toolbar */}
                {revisionsOpen ? (
                    <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-40">
                        <div className="absolute inset-0 bg-black/40" onClick={() => onToggleRevisions?.()} />
                        <aside className="absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-white border-r border-gray-200 overflow-auto p-4 shadow-xl">
                            {revisionsBody}
                        </aside>
                    </div>
                ) : null}
            </div>
            {/* Download Sidebar Modal */}
            {downloadOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setDownloadOpen(false)} />
                    <div className="relative bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h3 className="text-lg font-semibold mb-4 ">Download PDF</h3>
                        <div className="space-y-3 mb-6">
                            <label className="flex items-center gap-3"><input type="checkbox" checked={includeHeader} onChange={(e) => setIncludeHeader(e.target.checked)} /> <span>Include header</span></label>
                            <label className="flex items-center gap-3"><input type="checkbox" checked={includeFooter} onChange={(e) => setIncludeFooter(e.target.checked)} /> <span>Include footer</span></label>
                            <label className="flex items-center gap-3"><input type="checkbox" checked={includeWatermark} onChange={(e) => setIncludeWatermark(e.target.checked)} /> <span>Include watermark</span></label>
                            <label className="flex items-center gap-3"><input type="checkbox" checked={includeTitlePage} onChange={(e) => setIncludeTitlePage(e.target.checked)} /> <span>Include Title page</span></label>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setDownloadOpen(false)} className="cursor-pointer px-4 py-2 border rounded">Cancel</button>
                            <button onClick={() => {
                                // call parent handler
                                onRequestDownload?.({ includeHeader, includeFooter, includeWatermark, includeTitlePage });
                                setDownloadOpen(false);
                            }} className="cursor-pointer px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Download PDF</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Sync Name/Color Modal - styled to match the Create Screenplay dialog */}
            {syncNameOpen && (
                <div className="fixed inset-0 z-[1100] flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={() => onSyncNameClose?.()} />
                    <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl">
                        {/* Close */}
                        <button
                            type="button"
                            onClick={() => onSyncNameClose?.()}
                            aria-label="Close"
                            className="absolute top-4 right-4 p-1 text-zinc-400 hover:text-zinc-700 rounded transition-colors cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="px-6 pt-6 pb-5">
                            {/* Header */}
                            <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2.5">
                                <Pencil className="w-5 h-5 text-[#3B82F6]" />
                                Name &amp; Color
                            </h2>

                            {/* Revision name */}
                            <div className="mt-6">
                                <label
                                    htmlFor="revision-name"
                                    className="text-[11px] font-bold uppercase tracking-widest text-zinc-500"
                                >
                                    Revision Name
                                </label>
                                <input
                                    id="revision-name"
                                    value={syncName}
                                    onChange={(e) => setSyncName(e.target.value)}
                                    placeholder="Enter revision name"
                                    className="mt-2 w-full px-0 py-2 border-0 border-b border-zinc-200 placeholder:text-zinc-400 text-zinc-900 focus:outline-none focus:border-[#3B82F6] transition-colors text-[20px] font-semibold"
                                />
                            </div>

                            {/* Color Palette */}
                            <div className="mt-6">
                                <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-3">
                                    Color Palette
                                </p>
                                <div className="flex items-center gap-3 flex-wrap">
                                    {PROJECT_COLORS.map((c) => {
                                        const isSelected = syncColor === c.value;
                                        return (
                                            <button
                                                key={c.id}
                                                type="button"
                                                onClick={() => setSyncColor(c.value)}
                                                aria-label={`Select ${c.name}`}
                                                aria-pressed={isSelected}
                                                title={c.name}
                                                className={`cursor-pointer w-7 h-7 rounded-full transition-all ${isSelected ? 'ring-2 ring-offset-2 scale-105' : 'hover:scale-110'}`}
                                                style={{
                                                    backgroundColor: c.value,
                                                    ...(isSelected
                                                        ? ({ ['--tw-ring-color' as never]: c.value } as React.CSSProperties)
                                                        : {}),
                                                }}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 border-t border-zinc-100 flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => onSyncNameClose?.()}
                                className="flex-1 h-11 rounded-xl border border-zinc-200 text-zinc-900 font-semibold hover:bg-zinc-50 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => onSyncNameConfirm?.(syncName, syncColor)}
                                className="flex-[1.6] h-11 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold transition-colors cursor-pointer"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Autosave Settings Modal (managed by parent via onAutosaveSettings) */}
            {/* This component leaves the implementation to parent; if parent provides a UI, it will control state. */}
        </div>
    );
};
