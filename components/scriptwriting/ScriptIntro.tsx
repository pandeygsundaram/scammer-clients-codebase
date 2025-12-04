"use client";
import { createScreenplay, parseFountain, createScreenplayFromParsed } from "@/lib/screenplay/screenplay";
import { useRouter } from 'next/navigation';
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { IoAdd, IoCloudUpload } from "react-icons/io5";

export default function ScriptIntro({ movieId }: { movieId: string }) {
    const [started, setStarted] = useState(false);
    const router = useRouter();

    useEffect(() => {
        try {
            const saved = localStorage.getItem("projects_intro_started");
            if (saved === "1") setStarted(true);
        } catch (e) {
            // ignore
        }
    }, []);

    const handleStart = () => {
        setStarted(true);
        try {
            localStorage.setItem("projects_intro_started", "1");
        } catch (e) { }
    };

    const [modalOpen, setModalOpen] = useState(false);
    const [projectName, setProjectName] = useState("");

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
            const spResp: any = await createScreenplay({ title: projectName, movieId });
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
    const [parsedScenes, setParsedScenes] = useState<any[] | null>(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [importing, setImporting] = useState(false);
    const [importProgress, setImportProgress] = useState(0);
    const [closingPreview, setClosingPreview] = useState(false);

    const handleFile = async (file: File | null) => {
        if (!file) return;
        const text = await file.text();
        setParsing(true);
        try {
            const scenes: any = await parseFountain(text as string);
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
            const fullContent = (parsedScenes || []).map((s: any) => s.heading + '\n' + (s.lines || []).join('\n')).join('\n\n');
            const res: any = await createScreenplayFromParsed({ title: projectName, movieId, content: fullContent });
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
        { id: "s1", title: "Write/Import script", desc: "Write or upload your story as a script." },
        { id: "s2", title: "Collaborate", desc: "Collaborate effortlessly. Share scripts via links or secured PDFs." },
        { id: "s3", title: "Organise", desc: "Organize your docs with folders and add notes with ease." },
        { id: "s4", title: "Sync", desc: "Sync your script to project to start  pre-production steps." },
        
    ];

    // Scene preview component: renders a scene heading + excerpt (collapsed) and full formatted lines when expanded
    function ScenePreview({ scene, index }: { scene: any; index: number }) {
        const [expanded, setExpanded] = useState(false);

        const heading = scene.heading || '';
        const lines: string[] = Array.isArray(scene.lines) ? scene.lines : (scene.lines ? [scene.lines] : []);

        const headingRe = /^\s*(INT\.|EXT\.|INT\/EXT\.|EXT\.INT\.|INT|EXT)\b/i;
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
        <div className="p-8 min-h-[60vh]">

            <div className="bg-white rounded-2xl p-8 shadow-md min-h-[60vh] pt-20">
                <div className="flex items-center justify-between gap-6">
                    <div className="flex-1">
                        <div className="flex  gap-4  flex-col items-start">
                            <div className="bg-indigo-50 rounded-full p-3">
                                <Image src="/s1.svg" alt="m1" width={28} height={28} />
                            </div>
                            <b className="text-blue-500">Script Writing</b>
                            <div>
                                <h3 className="text-xl font-semibold">Begin writing script</h3>
                                <p className="text-sm text-gray-600">Team up and share your screenplays with ease.</p>
                            </div>
                        </div>



                        <div className="flex flex-row gap-3 mt-6">
                            <button
                                onClick={() => setModalOpen(true)}
                                className="mt-6 bg-blue-500 text-white px-4 py-0.5 rounded-xl flex items-center gap-2 hover:bg-blue-400 cursor-pointer trainsition-all duration-200"
                            >
                                <span className="font-semibold">Write Script</span>
                                <div className="m-1 bg-[#458df9c5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                                    <span className="-mt-0.5 text-white ">
                                        <IoAdd></IoAdd>
                                    </span>
                                </div>

                            </button>
                            <button
                                onClick={() => {
                                    setImportMounted(true);
                                    // allow mount then animate in
                                    setTimeout(() => setImportVisible(true), 10);
                                }}
                                className="mt-6 bg-indigo-50 px-4 py-0.5 rounded-xl flex items-center gap-2 hover:bg-indigo-100 cursor-pointer trainsition-all duration-200"
                            >
                                <span className="font-semibold  text-blue-500">Import Script</span>
                                <div className="m-1 bg-[#e3eeffc5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                                    <span className="-mt-0.5 text-white ">
                                        <IoCloudUpload className="text-blue-500"/>
                                    </span>
                                </div>

                            </button>
                        </div>
                    </div>

                    {/* File upload hidden field for import */}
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

                    <div className="h-[70%]">
                        <Image src="/scriptbg.svg" alt="illustration" width={400} height={400} />
                    </div>
                </div>

                <div className="mt-18 grid grid-cols-4 gap-6 ">
                    {features.map((it) => (
                        <div key={it.id} className="flex flex-col items-center text-center p-4">
                            <div className="bg-indigo-50 rounded-full p-4 mb-3">
                                <Image src={`/${it.id}.svg`} alt={it.title} width={48} height={48} />
                            </div>
                            <h4 className="font-semibold">{it.title}</h4>
                            <p className="text-sm text-gray-500">{it.desc}</p>
                        </div>
                    ))}
                </div>
                {modalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/40" onClick={() => setModalOpen(false)} />

                        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
                            <h2 className="text-lg font-semibold flex items-center gap-3">
                                {/* <span className="inline-block w-1 h-6 bg-blue-500 rounded" /> */}
                                <Image src="/s1.svg" alt="illustration" width={18} height={18} className="my-4 text-blue-500" />
                                Name your Screenplay
                            </h2>
                            
                            <label className="block text-sm text-gray-700 mt-4">Screenplay name (v1)</label>
                            <input
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                placeholder="Enter screenplay name"
                                className="mt-2 w-full px-4 py-3 rounded-xl border border-orange-300 placeholder:text-gray-300 outline-none"
                            />

                            <div className="mt-6">
                                <button
                                    onClick={async (e) => {
                                        if (parsedScenes && parsedScenes.length > 0) {
                                            // user provided a name for import — close modal and open preview
                                            setModalOpen(false);
                                            setTimeout(() => setPreviewOpen(true), 150);
                                        } else {
                                            await handleCreateProject(e as any);
                                        }
                                    }}
                                    className="w-full bg-blue-500 text-white py-3 rounded-full hover:bg-blue-600 cursor-pointer"
                                >
                                    {parsedScenes && parsedScenes.length > 0 ? 'Continue' : 'Create Screenplay'}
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
                                    {parsedScenes.map((s: any, idx: number) => (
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

                        <aside className={`absolute right-0 top-16 bottom-0 w-[420px] bg-white rounded-l-2xl shadow-2xl z-50 transform transition-transform duration-300 flex flex-col ${importVisible ? 'translate-x-0' : 'translate-x-full'}`}>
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
        </div>
    );
}
