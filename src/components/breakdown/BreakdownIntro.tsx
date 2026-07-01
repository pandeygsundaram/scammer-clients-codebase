"use client";
import { createScreenplay, parseFountain, createScreenplayFromParsed, getAllScreenplays, getScreenplayById } from "@/lib/screenplay/screenplay";
import { resolveProjectColor } from "@/lib/constants/projectColors";
import { createBreakdownFromScreenplay } from '@/lib/breakdown/breakdown';
import { useRouter } from 'next/navigation';
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { IoAdd, IoCloudUpload, IoFilm, IoPlayCircle } from "react-icons/io5";
import WelcomeScreen from "../shared/WelcomeScreen";
import type { Screenplay, ParsedScene, ContentNode, SceneGroup } from '@/types/screenplay';

export default function BreakdownIntro({ movieId }: { movieId: string }) {
    const router = useRouter();

    useEffect(() => {
        try {
            localStorage.getItem("projects_intro_started");
        } catch {
            // ignore
        }
    }, []);

    const [modalOpen, setModalOpen] = useState(false);
    const [projectName, setProjectName] = useState("");
    const [screenplaysList, setScreenplaysList] = useState<Screenplay[] | null>(null);
    const [selectedScreenplayId, setSelectedScreenplayId] = useState<string | null>(null);
    const [screenplayPreview, setScreenplayPreview] = useState<Screenplay | null>(null);
    const [screenplayPreviewOpen, setScreenplayPreviewOpen] = useState(false);
    const [creatingBreakdown, setCreatingBreakdown] = useState(false);

    const SCRIPT_FONT = '"Courier Prime", Courier, monospace';

    // preview expanded state: track expanded/collapsed scenes in the screenplay preview overlay
    const [previewExpandedScenes, setPreviewExpandedScenes] = useState<Record<string, boolean>>({});

    // Local preview renderer (matches ScreenplayEditor PreviewRenderer)
    function PreviewRenderer({ nodes, hideSceneLabel }: { nodes: ContentNode[]; hideSceneLabel?: boolean }) {
        const baseStyle = { fontFamily: SCRIPT_FONT } as React.CSSProperties;
        return (
            <div style={{ ...baseStyle }} className="max-w-full break-words box-border">
                {nodes.map((n: ContentNode, idx: number) => {
                    if (!n) return null;
                    const text = (n.children || []).map((c: { text: string }) => c.text).join('\n');
                    if (n.type === 'scene') {
                        const label = n.sceneLabel || '';
                        return (
                            <div key={n.id || idx} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32 }}>
                                {!hideSceneLabel && (
                                    <>
                                        <div style={{ position: 'absolute', left: -64, top: 0, width: 56, textAlign: 'right' }} className="font-mono text-black">{label}</div>
                                        <div style={{ position: 'absolute', right: -64, top: 0, width: 56, textAlign: 'left' }} className="font-mono text-black">{label}</div>
                                    </>
                                )}
                                <div className="scene-text px-8" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</div>
                            </div>
                        );
                    }
                    if (n.type === 'character') {
                        return (
                            <div key={n.id || idx} className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full" style={{ ...baseStyle }}>{text}</div>
                        );
                    }
                    if (n.type === 'parenthetical') {
                        return (
                            <div key={n.id || idx} className="text-sm text-center mb-1 italic relative mx-auto max-w-md" style={{ ...baseStyle }}>({text})</div>
                        );
                    }
                    if (n.type === 'dialogue') {
                        return (
                            <div key={n.id || idx} className="text-left mb-4 px-6 sm:px-24" style={{ ...baseStyle }}>{text}</div>
                        );
                    }
                    if (n.type === 'transition') {
                        return (
                            <div key={n.id || idx} className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16" style={{ ...baseStyle }}>{text}</div>
                        );
                    }
                    // action or general
                    return (
                        <div key={n.id || idx} className="mb-4 px-6 sm:px-16" style={{ ...baseStyle }}>{text}</div>
                    );
                })}
            </div>
        );
    }

    // when the modal opens, fetch existing screenplays for this movie
    useEffect(() => {
        let mounted = true;
        if (!modalOpen) return;
        (async () => {
            try {
                setScreenplaysList(null);
                const list = await getAllScreenplays({ movieId });
                if (!mounted) return;
                setScreenplaysList(Array.isArray(list) ? list : (list ? [list] : []));
                if (Array.isArray(list) && list.length > 0) setSelectedScreenplayId(list[0].id);
            } catch (e) {
                console.error('Failed to load screenplays', e);
                if (mounted) setScreenplaysList([]);
            }
        })();
        return () => { mounted = false; };
    }, [modalOpen, movieId]);
   
    // import panel mount/visibility for animation
    const [importMounted, setImportMounted] = useState(false);
    const [importVisible, setImportVisible] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const handleCreateProject = async (_e?: React.FormEvent) => {
        if (!projectName.trim()) return;
        try {
            const spResp = await createScreenplay({ title: projectName, movieId });
            const screenplayId = spResp?.id;
            if (screenplayId) {
                // redirect to write page
                router.push(`/script/${screenplayId}/write`);
            }
        } catch (err) {
            console.error('Create screenplay failed', err);
        }
        setProjectName("");
        setModalOpen(false);
    };

    // --- Import flow ---
    const [parsing, setParsing] = useState(false);
    const [parsedScenes, setParsedScenes] = useState<ParsedScene[] | null>(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [importing, setImporting] = useState(false);
    const [importProgress, setImportProgress] = useState(0);
    const [closingPreview, setClosingPreview] = useState(false);

    const handleFile = async (file: File | null) => {
        if (!file) return;
        const text = await file.text();
        setParsing(true);
        try {
            const scenes = await parseFountain(text);
            setParsedScenes(scenes || []);
            // show modal to accept name
            setModalOpen(true);
            // keep the parsed scenes and file content in state for import
            // preview will open only after user confirms the name (Continue)
        } catch (e) {
            console.error('Parse failed', e);
        } finally {
            setParsing(false);
        }
    };

    const handleImport = async () => {
        if (!projectName.trim()) return;
        // start importing progress UI
        setImporting(true);
        setImportProgress(5);
        let intId: number | null = null;
        intId = window.setInterval(() => {
            setImportProgress(p => {
                const next = p + Math.floor(Math.random() * 8) + 3; // 3-10
                return next >= 80 ? 80 : next;
            });
        }, 300);

        try {
            const fullContent = (parsedScenes || []).map((s: ParsedScene) => (s.heading || '') + '\n' + (s.lines || []).join('\n')).join('\n\n');
            const res = await createScreenplayFromParsed({ title: projectName, movieId, content: fullContent });
            const id = res?.id;

            // finish progress
            setImportProgress(100);
            if (intId) { clearInterval(intId); intId = null; }
            // short delay so progress bar reaches 100% visually
            await new Promise(r => setTimeout(r, 350));

            // animate preview closing
            setClosingPreview(true);
            // wait for animation
            await new Promise(r => setTimeout(r, 300));

            // finally navigate and reset
            if (id) router.push(`/script/${id}/write`);
        } catch (e) {
            console.error('Import failed', e);
        } finally {
            if (intId) { clearInterval(intId); }
            setImporting(false);
            setImportProgress(0);
            setClosingPreview(false);
            setModalOpen(false);
            setPreviewOpen(false);
            setProjectName('');
            setParsedScenes(null);
        }
    };


    const features = [
        { id: "importic", title: "Sync Script", desc: "Preview and Sync Screen play of a project, Single click Project Update" },
        { id: "elements", title: "Tag Elements", desc: "Click and tag elements and highlight production requirements. Add notes and more." },
        { id: "report", title: "Scene Summaries", desc: "Generate organized records for every tagged production element." },
        { id: "share", title: "Share with Teams", desc: "Collaborate with departments and keep everyone production-ready." },
    ];

    // Scene preview component: renders a scene heading + excerpt (collapsed) and full formatted lines when expanded
    function ScenePreview({ scene, index }: { scene: SceneGroup; index: number }) {
        const [expanded, setExpanded] = useState(false);

        const heading = scene.heading || '';
        const lines: string[] = Array.isArray(scene.lines) ? scene.lines : (scene.lines ? [scene.lines] : []);

        const isAllCaps = (s: string) => {
            const t = s.trim();
            if (!t) return false;
            return /[A-Z0-9 \-\.\'\"]+/.test(t) && !/[a-z]/.test(t);
        };
        const isTransition = (s: string) => {
            const t = s.trim().toUpperCase();
            return t.endsWith('TO:') || t.startsWith('CUT TO') || t.startsWith('FADE OUT') || t.startsWith('FADE IN') || /TO:$/.test(t);
        };

        const renderLine = (text: string, idx: number, prevType?: string) => {
            const trimmed = text.trim();
            if (!trimmed) return <div key={idx} className="mb-1" />;

            // parenthetical
            if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
                return (
                    <div key={idx} className="text-sm text-center italic relative mx-auto max-w-md">
                        <span className="select-none inline" aria-hidden>(</span>
                        <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: 'inline' }}>{trimmed.slice(1, -1).trim()}</span>
                        <span className="select-none inline" aria-hidden>)</span>
                    </div>
                );
            }

            if (isTransition(trimmed)) {
                return (
                    <div key={idx} className="uppercase text-left mb-2 mt-2 font-medium tracking-wide px-6 sm:px-16">{trimmed}</div>
                );
            }

            if (isAllCaps(trimmed) && trimmed.length <= 60) {
                // character
                return (
                    <div key={idx} className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full">{trimmed}</div>
                );
            }

            // dialogue if previous was character or parenthetical
            if (prevType === 'character' || prevType === 'parenthetical') {
                return (
                    <div key={idx} className="text-left mb-2 px-6 sm:px-24">{trimmed}</div>
                );
            }

            // default action/general
            return (
                <div key={idx} className="mb-2 px-6 sm:px-16">{trimmed}</div>
            );
        };

        // determine types for dialogue relation
        const types: string[] = [];
        for (let i = 0; i < lines.length; i++) {
            const t = lines[i].trim();
            if (!t) { types.push(''); continue; }
            if (t.startsWith('(') && t.endsWith(')')) { types.push('parenthetical'); continue; }
            if (isTransition(t)) { types.push('transition'); continue; }
            if (isAllCaps(t) && t.length <= 60) { types.push('character'); continue; }
            // if previous was character or parenthetical, mark as dialogue
            if (i > 0 && (types[i - 1] === 'character' || types[i - 1] === 'parenthetical')) { types.push('dialogue'); continue; }
            types.push('action');
        }

        return (
            <li key={index} className="bg-white border rounded p-3 cursor-pointer" onClick={() => setExpanded(v => !v)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpanded(v => !v); }}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-10 text-right text-gray-400 font-mono">{index + 1}</div>
                        <div className="font-mono text-sm uppercase font-bold">{heading}</div>
                    </div>
                </div>

                <div className="mt-3 text-sm text-gray-800">
                    {expanded && (
                        <div>
                            {lines.map((ln, i) => renderLine(ln, i, types[i - 1]))}
                        </div>
                    )}
                </div>
            </li>
        );
    }

    // Helper: group content_json nodes into scene buckets similar to ScreenplayEditor.groupScenes
    function groupScenes(content: ContentNode[] | null): { heading: string; nodes: ContentNode[] }[] {
        if (!content || !content.length) return [];
        const scenes: { heading: string; nodes: ContentNode[] }[] = [];
        let current: { heading: string; nodes: ContentNode[] } | null = null;
        for (let i = 0; i < content.length; i++) {
            const n = content[i];
            if (!n) continue;
            if (n.type === 'scene') {
                const heading = (n.children || []).map((c: { text: string }) => c.text).join('\n');
                current = { heading, nodes: [n] };
                scenes.push(current);
            } else {
                if (!current) {
                    // start a pseudo-scene for leading blocks before the first explicit scene
                    current = { heading: '', nodes: [n] };
                    scenes.push(current);
                } else {
                    current.nodes.push(n);
                }
            }
        }
        return scenes;
    }
    return (
        <div className="p-8">
            <WelcomeScreen
                mainIcon={<IoFilm className="w-7 h-7 text-blue-500" />}
                badgeText="Breakdown"
                title="Breakdown your script"
                description="Analyze scenes and identify all production elements required for filming."
                illustrationSrc="/icons/breakdownbg.svg"
                primaryButton={{
                    label: "Sync Script",
                    onClick: () => setModalOpen(true),
                    icon: <IoAdd />,
                }}
                secondaryButton={{
                    label: "Tutorials",
                    onClick: () => {
                        setImportMounted(true);
                        setTimeout(() => setImportVisible(true), 10);
                    },
                    icon: <IoPlayCircle />,
                }}
                features={features.map(f => ({
                    ...f,
                    icon: `/icons/${f.id}.svg`
                }))}
                featuresAlign="left"
            />

            {/* Hidden File Input */}
            <input
                ref={fileInputRef}
                type="file"
                accept=".fountain,.txt"
                className="hidden"
                onChange={async (e) => {
                    const f = e.target.files?.[0] ?? null;
                    if (f) await handleFile(f);
                    e.currentTarget.value = '';
                }}
            />
                {modalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/40" onClick={() => setModalOpen(false)} />

                        <div className="relative bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
                            {/* Close */}
                            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 p-1 rounded hover:bg-gray-100 text-gray-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>

                            {/* Header */}
                            <div className="px-6 pt-6 pb-4">
                                <h2 className="text-xl font-bold flex items-center gap-2.5 text-gray-900">
                                    <Image src="/s1.svg" alt="" width={20} height={20} className="text-blue-500" />
                                    {(() => {
                                        const selectedTitle = screenplaysList?.find(sp => sp.id === selectedScreenplayId)?.title;
                                        return selectedTitle ? `Confirm "${selectedTitle}"` : 'Confirm your Screenplay';
                                    })()}
                                </h2>
                                <p className="mt-2 text-sm text-gray-500 leading-relaxed">Select an existing screenplay to use for this project. You can preview it after confirming.</p>
                            </div>

                            {/* List */}
                            <div className="px-6 pb-2">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Select Version</p>

                                {screenplaysList === null && (
                                    <div className="text-sm text-gray-400 py-4 text-center">Loading…</div>
                                )}
                                {screenplaysList && screenplaysList.length === 0 && (
                                    <div className="text-sm text-gray-400 py-4 text-center">No screenplays found.</div>
                                )}
                                {screenplaysList && screenplaysList.length > 0 && (
                                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                                        {screenplaysList.map((sp: Screenplay) => {
                                            const isSelected = selectedScreenplayId === sp.id;
                                            const date = sp.updated_at || sp.created_at;
                                            const formatted = (() => {
                                                if (!date) return '';
                                                const d = new Date(date);
                                                const datePart = d.toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                                                const timePart = d.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '').replace(' ', '');
                                                return `Edited ${datePart} at ${timePart}`;
                                            })();
                                            const version = sp.version ?? 1;
                                            // Per-screenplay color from the project palette. Falls
                                            // back to the first palette entry for pre-existing rows
                                            // where `color` is null (matches the edit-screen rule).
                                            const projectColor = resolveProjectColor(sp.color);
                                            return (
                                                <div
                                                    key={sp.id}
                                                    onClick={() => setSelectedScreenplayId(sp.id)}
                                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer border transition-all ${isSelected ? 'border-blue-100 bg-blue-50' : 'border-transparent hover:bg-gray-50'}`}
                                                >
                                                    {/* Left color bar — always visible, tinted by
                                                        the screenplay's project color so users can
                                                        identify a row at a glance. Selected rows
                                                        keep the blue background tint + check icon
                                                        as the selection cue. */}
                                                    <div
                                                        className="w-1 h-10 rounded-full shrink-0 -ml-1"
                                                        style={{ backgroundColor: projectColor }}
                                                    />
                                                    {/* Version badge */}
                                                    <div className={`text-[11px] font-bold px-2 py-1 rounded-lg shrink-0 ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                                        V{version}
                                                    </div>
                                                    {/* Info */}
                                                    <div className="flex-1 min-w-0">
                                                        <p className={`text-sm truncate ${isSelected ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>{sp.title}</p>
                                                        <p className="text-[12px] font-medium text-gray-400 mt-0.5">{formatted}</p>
                                                    </div>
                                                    {/* Check */}
                                                    {isSelected && (
                                                        <svg className="w-5 h-5 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <circle cx="12" cy="12" r="10" strokeWidth="2" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4" />
                                                        </svg>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="px-6 py-4 flex justify-end gap-3 border-t border-gray-100 mt-2">
                                <button onClick={() => setModalOpen(false)} className="px-5 py-2 text-sm font-medium border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors">Cancel</button>
                                <button onClick={async () => {
                                    const pickId = selectedScreenplayId || (screenplaysList && screenplaysList[0] && screenplaysList[0].id) || null;
                                    if (!pickId) { setModalOpen(false); return; }
                                    try {
                                        const sp = await getScreenplayById(pickId);
                                        setScreenplayPreview(sp);
                                        setScreenplayPreviewOpen(true);
                                    } catch (e) {
                                        console.error('Failed to load screenplay for preview', e);
                                    }
                                    setModalOpen(false);
                                }} className="px-6 py-2 text-sm font-semibold bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors">Confirm</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Screenplay preview overlay (read-only) */}
                {screenplayPreviewOpen && screenplayPreview && (
                    <div className="fixed inset-0 z-50 flex items-start justify-center pt-6">
                        <div className="absolute inset-0 bg-black/30" onClick={() => setScreenplayPreviewOpen(false)} />
                        <div className={`relative bg-white rounded-lg max-w-5xl w-full mx-6 h-[calc(100vh-48px)] overflow-hidden flex flex-col`}>
                            <div className="p-6 border-b flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold">{screenplayPreview.title}</h3>
                                    <div className="text-sm text-gray-500">Preview of screenplay content (read-only)</div>
                                </div>
                                <div>
                                    <button onClick={() => setScreenplayPreviewOpen(false)} className="text-sm text-gray-500">Close</button>
                                </div>
                            </div>
                            <div className="p-6 flex-1 overflow-auto">
                                {screenplayPreview.content_json ? (
                                    (() => {
                                        const scenes = groupScenes((screenplayPreview.content_json as ContentNode[]) || []);
                                        if (!scenes || scenes.length === 0) return <div className="text-sm text-gray-500">No scenes available</div>;
                                        return (
                                            <ul className="space-y-3">
                                                {scenes.map((sc: { heading: string; nodes: ContentNode[] }, idx: number) => {
                                                    const key = `sc-${idx}`;
                                                    const isExpanded = !!previewExpandedScenes[key];
                                                    const heading = sc.heading || `Scene ${idx + 1}`;
                                                    return (
                                                        <li key={key} className={`border rounded bg-white`}>
                                                            <div className={`p-3 flex items-center justify-between cursor-pointer ${isExpanded ? '' : ''}`} onClick={() => setPreviewExpandedScenes(s => ({ ...s, [key]: !s[key] }))} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setPreviewExpandedScenes(s => ({ ...s, [key]: !s[key] })); }}>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="flex-shrink-0 w-10 text-right text-gray-400 font-mono">{idx + 1}</div>
                                                                    <div className="font-medium text-sm">{heading}</div>
                                                                </div>
                                                                <div className="text-sm text-gray-500">{isExpanded ? 'Hide' : 'Show'}</div>
                                                            </div>
                                                            {isExpanded && (
                                                                <div className="p-3 text-sm text-gray-800 max-h-[60vh] overflow-auto">
                                                                    {/* render formatted scene blocks using PreviewRenderer; hide labels because header shows them */}
                                                                    <PreviewRenderer nodes={sc.nodes} hideSceneLabel />
                                                                </div>
                                                            )}
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        );
                                    })()
                                ) : screenplayPreview.content ? (
                                    <div className="whitespace-pre-wrap text-sm text-gray-800">{screenplayPreview.content}</div>
                                ) : (
                                    <pre className="whitespace-pre-wrap text-sm text-gray-800">{JSON.stringify(screenplayPreview, null, 2)}</pre>
                                )}
                            </div>
                            <div className="p-6 border-t flex justify-end gap-3 flex-shrink-0">
                                <button onClick={async () => {
                                    if (!screenplayPreview) return;
                                    setCreatingBreakdown(true);
                                    try {
                                        await createBreakdownFromScreenplay(screenplayPreview.id);
                                        // navigate to breakdown edit view for this movie
                                        router.push(`/breakdown/${movieId}/edit`);
                                    } catch (err) {
                                        console.error('Failed to create breakdown', err);
                                    } finally {
                                        setCreatingBreakdown(false);
                                    }
                                }} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50" disabled={creatingBreakdown}>{creatingBreakdown ? 'Creating…' : 'Confirm'}</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Processing indicator when parsing */}
                {parsing && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/20" />
                        <div className="bg-white rounded p-6 shadow">Processing…</div>
                    </div>
                )}

                {/* Preview overlay showing scenes */}
                {previewOpen && parsedScenes && (
                    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12">
                        <div className="absolute inset-0 bg-black/30" onClick={() => { if (!importing) setPreviewOpen(false); }} />
                        <div className={`relative bg-white rounded-lg max-w-5xl w-full mx-6 h-[calc(100vh-48px)] overflow-hidden flex flex-col transition-all duration-300 ${closingPreview ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
                            <div className="p-6 border-b flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold">Scenes to Import</h3>
                                    <p className="text-sm text-gray-500">Review scenes and click Import Script when ready.</p>
                                </div>
                                <div>
                                    <button onClick={() => setPreviewOpen(false)} className="text-sm text-gray-500">Close</button>
                                </div>
                            </div>
                            <div className="p-6 flex-1 overflow-auto">
                                <ul className="space-y-3">
                                    {parsedScenes.map((s: ParsedScene, idx: number) => (
                                        <ScenePreview scene={{ heading: s.heading || '', lines: s.lines || [] }} index={idx} key={idx} />
                                    ))}
                                </ul>
                            </div>
                            <div className="p-6 border-t flex justify-end gap-3 flex-shrink-0">
                                <button disabled={importing} onClick={() => { setPreviewOpen(false); setModalOpen(false); setParsedScenes(null); }} className="px-4 py-2 border rounded disabled:opacity-50">Cancel</button>
                                <button disabled={importing} onClick={handleImport} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50">Import Script</button>
                            </div>

                            {/* Importing overlay */}
                            {importing && (
                                <div className="absolute inset-0 bg-white/90 flex items-center justify-center">
                                    <div className="w-full max-w-md px-6">
                                        <div className="flex items-center gap-4">
                                            <svg className="animate-spin h-6 w-6 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                                            </svg>
                                            <div className="flex-1">
                                                <div className="text-sm font-medium text-gray-700">Importing script…</div>
                                                <div className="w-full mt-2 bg-gray-200 h-2 rounded overflow-hidden">
                                                    <div className="h-2 bg-blue-500 rounded transition-all" style={{ width: `${importProgress}%` }} />
                                                </div>
                                            </div>
                                            <div className="w-12 text-sm text-right text-gray-600">{importProgress}%</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Import Sidebar Panel (mounted for animation) */}
                {importMounted && (
                    <div className="fixed inset-0 z-50">
                        {/* Backdrop (click to dismiss) */}
                        <div
                            className={`absolute inset-0 bg-black/30 transition-opacity ${importVisible ? 'opacity-100' : 'opacity-0'}`}
                            onClick={() => {
                                setImportVisible(false);
                                setTimeout(() => setImportMounted(false), 300);
                            }}
                        />

                        <aside className={`absolute right-0 top-16 bottom-0 w-full max-w-[420px] bg-white rounded-l-2xl shadow-2xl z-50 transform transition-transform duration-300 flex flex-col ${importVisible ? 'translate-x-0' : 'translate-x-full'}`}>
                            <div className="border-b">
                                <div className="flex items-center gap-3 bg-blue-500 p-6 ">
                                    <img src="/s5.svg" alt="import" className="w-10 h-10" />
                                    <div>
                                        <h3 className="font-semibold text-white">Import Screenplay</h3>
                                        <p className="text-sm text-white">Supported: .fdx, .txt, .pdf, .fountain</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 flex-1 overflow-auto">
                                <div className="mb-4">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".fdx,.txt,.pdf,.fountain"
                                        multiple
                                        onChange={(e) => {
                                            const files = e.target.files;
                                            if (!files) return;
                                            const arr = Array.from(files);
                                            const allowed = arr.filter(f => {
                                                const name = f.name.toLowerCase();
                                                return name.endsWith('.fdx') || name.endsWith('.txt') || name.endsWith('.pdf') || name.endsWith('.fountain');
                                            });
                                            const merged = [...selectedFiles];
                                            for (const f of allowed) {
                                                if (!merged.find(m => m.name === f.name)) merged.push(f);
                                            }
                                            setSelectedFiles(merged);
                                            e.currentTarget.value = '';
                                        }}
                                        className="hidden"
                                    />

                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            const dt = e.dataTransfer;
                                            if (!dt) return;
                                            const arr = Array.from(dt.files);
                                            const allowed = arr.filter(f => {
                                                const name = f.name.toLowerCase();
                                                return name.endsWith('.fdx') || name.endsWith('.txt') || name.endsWith('.pdf') || name.endsWith('.fountain');
                                            });
                                            const merged = [...selectedFiles];
                                            for (const f of allowed) {
                                                if (!merged.find(m => m.name === f.name)) merged.push(f);
                                            }
                                            setSelectedFiles(merged);
                                        }}
                                        className="w-full border-2 border-dashed border-blue-200 rounded-lg p-6 text-center cursor-pointer hover:bg-blue-50"
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            <img src="/file.svg" alt="upload" className="w-10 h-10" />
                                            <div className="font-medium text-sm text-blue-600">Click or drag files here to upload</div>
                                            <div className="text-xs text-gray-500">Supported: .fdx, .txt, .pdf, .fountain</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {selectedFiles.length === 0 && (
                                        <div className="text-sm text-gray-500">No files selected. Use the chooser above to pick files.</div>
                                    )}
                                    {selectedFiles.map((f, idx) => (
                                        <div key={`${f.name}-${idx}`} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                {/* <div className="w-8 h-8 rounded bg-white flex items-center justify-center text-sm font-medium text-gray-700 border">{f.name.split('.').pop()?.toUpperCase()}</div> */}
                                                <div className="text-sm truncate max-w-[220px]">{f.name}</div>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const copy = [...selectedFiles];
                                                    copy.splice(idx, 1);
                                                    setSelectedFiles(copy);
                                                }}
                                                className="text-red-500 cursor-pointer p-1"
                                                aria-label={`Remove ${f.name}`}
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="p-6 border-t flex gap-3 flex-shrink-0">
                                <button onClick={() => { setImportVisible(false); setTimeout(() => { setImportMounted(false); setSelectedFiles([]); }, 300); }} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">Cancel</button>
                                <button onClick={async () => {
                                    if (!selectedFiles || selectedFiles.length === 0) return;
                                    // parse the first selected file for now
                                    const f = selectedFiles[0];
                                    // hide sidebar
                                    setImportVisible(false);
                                    setTimeout(() => setImportMounted(false), 300);
                                    // trigger parsing and preview flow
                                    await handleFile(f);
                                    // clear selected files (optional)
                                    setSelectedFiles([]);
                                }} className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer">Confirm</button>
                            </div>
                        </aside>
                    </div>
                )}
                <br />
                <br />


        </div>
    );
}
