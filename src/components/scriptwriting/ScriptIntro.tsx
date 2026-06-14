"use client";
import { createScreenplay, parseFountain, createScreenplayFromParsed,} from "@/lib/screenplay/screenplay";
import {
  PROJECT_COLORS,
  DEFAULT_PROJECT_COLOR,
  type ProjectColor,
} from "@/lib/constants/projectColors";
import { useRouter } from 'next/navigation';
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { IoAdd, IoCloudUpload, IoFilm } from "react-icons/io5";
import { FileText, X } from "lucide-react";
import WelcomeScreen from "../shared/WelcomeScreen";
import type { ParsedScene } from '@/types/screenplay';

export default function ScriptIntro({ movieId }: { movieId: string }) {
    const [started, setStarted] = useState(false);
    const router = useRouter();

    useEffect(() => {
        try {
            const saved = localStorage.getItem("projects_intro_started");
            if (saved === "1") setStarted(true);
        } catch {
            // ignore
        }
    }, []);

   
    const [modalOpen, setModalOpen] = useState(false);
    const [projectName, setProjectName] = useState("");
    // Per design: default selection is the FIRST color in the palette
    // (so the picker order itself controls what "default" means).
    const [selectedColor, setSelectedColor] =
        useState<ProjectColor>(DEFAULT_PROJECT_COLOR);

    // import panel mount/visibility for animation
    const [importMounted, setImportMounted] = useState(false);
    const [importVisible, setImportVisible] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const handleCreateProject = async (e?: React.FormEvent) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        if (!projectName.trim()) return;
        // mock save
        console.log("Creating project", projectName);
        // simulate network
        // await new Promise((r) => setTimeout(r, 400));
        try {
            const spResp = await createScreenplay({ title: projectName, movieId, color: selectedColor }) as { success: boolean; id: string };
            const screenplayId = spResp?.id;
            if (screenplayId) {
                // redirect to write page
                router.push(`/script/${screenplayId}/write`);
            }
        } catch (err) {
            console.error('Create screenplay failed', err);
        }
        setProjectName("");
        setSelectedColor(DEFAULT_PROJECT_COLOR);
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
            const scenes = await parseFountain(text as string) as ParsedScene[];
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
            const fullContent = (parsedScenes || []).map((s: ParsedScene) => (s.heading || '') + '\n' + ((s.lines || []) as string[]).join('\n')).join('\n\n');
            const res = await createScreenplayFromParsed({ title: projectName, movieId, content: fullContent, color: selectedColor }) as { success: boolean; id: string };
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
        { id: "s1", title: "Write Scripts", desc: "Create and format industry-standard screenplays with ease." },
        { id: "s2", title: "Collaborate", desc: "Work together with writers, directors, and production teams in real time, effortlessly." },
        { id: "s3", title: "Organize Drafts", desc: "Manage script versions in one place. Organise docs into folders and add notes." },
        { id: "s4", title: "Sync to Production", desc: "Connect scripts directly to breakdowns, schedules, and budgeting." },
    ];

    // Scene preview component: renders a scene heading + excerpt (collapsed) and full formatted lines when expanded
    function ScenePreview({ scene, index }: { scene: ParsedScene; index: number }) {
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
            if (i > 0 && (types[i-1] === 'character' || types[i-1] === 'parenthetical')) { types.push('dialogue'); continue; }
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
                            {lines.map((ln, i) => renderLine(ln, i, types[i-1]))}
                        </div>
                    )}
                </div>
            </li>
        );
    }

    return (
        <div className="p-8">
            <WelcomeScreen
                mainIcon={<IoFilm className="w-7 h-7 text-blue-500" />}
                badgeText="Script Writing"
                title="Write Your Story"
                description="Create, edit, and collaborate on professional screenplays from a single workspace."
                illustrationSrc="/scriptbg.svg"
                primaryButton={{
                    label: "Write Script",
                    onClick: () => setModalOpen(true),
                    icon: <IoAdd />,
                }}
                secondaryButton={{
                    label: "Import Script",
                    onClick: () => {
                        setImportMounted(true);
                        setTimeout(() => setImportVisible(true), 10);
                    },
                    icon: <IoCloudUpload />,
                }}
                features={features.map(f => ({
                    ...f,
                    icon: `/${f.id}.svg`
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
                        <div
                            className="absolute inset-0 bg-black/40"
                            onClick={() => setModalOpen(false)}
                        />

                        <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl">
                            {/* Close */}
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                aria-label="Close"
                                className="absolute top-4 right-4 p-1 text-zinc-400 hover:text-zinc-700 rounded transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="px-6 pt-6 pb-5">
                                {/* Header */}
                                <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2.5">
                                    <FileText className="w-5 h-5 text-zinc-900" />
                                    Create Screenplay
                                </h2>

                                {/* Name */}
                                <div className="mt-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <label
                                            htmlFor="screenplay-name"
                                            className="text-[11px] font-bold uppercase tracking-widest text-zinc-500"
                                        >
                                            Screenplay Name
                                        </label>
                                        <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                            V1
                                        </span>
                                    </div>
                                    <input
                                        id="screenplay-name"
                                        value={projectName}
                                        onChange={(e) => setProjectName(e.target.value)}
                                        placeholder="e.g., Feature Film, TV Pilot, Short Film"
                                        className="w-full px-0 py-2 border-0 border-b border-zinc-200 placeholder:text-zinc-400 text-zinc-900 focus:outline-none focus:border-[#3B82F6] transition-colors text-[20px] font-semibold"
                                    />
                                </div>

                                {/* Color Palette */}
                                <div className="mt-6">
                                    <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-3">
                                        Color Palette
                                    </p>
                                    <div className="flex items-center gap-3 flex-wrap">
                                        {PROJECT_COLORS.map((c) => {
                                            const isSelected = selectedColor === c.value;
                                            return (
                                                <button
                                                    key={c.id}
                                                    type="button"
                                                    onClick={() => setSelectedColor(c.value)}
                                                    aria-label={`Select ${c.name}`}
                                                    aria-pressed={isSelected}
                                                    title={c.name}
                                                    className={`w-7 h-7 rounded-full transition-all ${
                                                        isSelected
                                                            ? "ring-2 ring-offset-2 scale-105"
                                                            : "hover:scale-110"
                                                    }`}
                                                    style={{
                                                        backgroundColor: c.value,
                                                        ...(isSelected
                                                            ? ({ ["--tw-ring-color" as never]: c.value } as React.CSSProperties)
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
                                    onClick={() => setModalOpen(false)}
                                    className="flex-1 h-11 rounded-xl border border-zinc-200 text-zinc-900 font-semibold hover:bg-zinc-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={!projectName.trim()}
                                    onClick={async (e) => {
                                        if (parsedScenes && parsedScenes.length > 0) {
                                            // user provided a name for import — close
                                            // modal and open preview. The selected
                                            // color is held in state and applied on
                                            // the final import via handleImport.
                                            setModalOpen(false);
                                            setTimeout(() => setPreviewOpen(true), 150);
                                        } else {
                                            await handleCreateProject(e as React.MouseEvent);
                                        }
                                    }}
                                    className="flex-[1.6] h-11 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {parsedScenes && parsedScenes.length > 0
                                        ? "Continue"
                                        : "Create Screenplay"}
                                </button>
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
                    <div className={`relative bg-white rounded-lg max-w-5xl w-full mx-6 overflow-hidden transition-all duration-300 ${closingPreview ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
                            <div className="p-6 border-b flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold">Scenes to Import</h3>
                                    <p className="text-sm text-gray-500">Review scenes and click Import Script when ready.</p>
                                </div>
                                <div>
                                    <button onClick={() => setPreviewOpen(false)} className="text-sm text-gray-500">Close</button>
                                </div>
                            </div>
                            <div className="p-6 max-h-[60vh] overflow-auto">
                                <ul className="space-y-3">
                                    {parsedScenes.map((s: ParsedScene, idx: number) => (
                                        <ScenePreview scene={s} index={idx} key={idx} />
                                    ))}
                                </ul>
                            </div>
                            <div className="p-6 border-t flex justify-end gap-3">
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

                        <aside className={`absolute right-0 top-16 bottom-0 w-105 bg-white rounded-l-2xl shadow-2xl z-50 transform transition-transform duration-300 flex flex-col ${importVisible ? 'translate-x-0' : 'translate-x-full'}`}>
                            <div className="border-b">
                                <div className="flex items-center gap-3 bg-blue-500 p-6 ">
                                    <Image width={10} height={10} src="/s5.svg" alt="import" className="w-10 h-10" />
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
                                            <Image
                                            width={10}
                                            height={10}
                                            src="/file.svg" alt="upload" className="w-10 h-10" />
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
