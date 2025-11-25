'use client';

import React, { useEffect, useState } from 'react';
import { FiTrash2, FiSave, FiCornerDownLeft, FiPlus, FiDownload, FiRefreshCw } from 'react-icons/fi';
import { MdOutlineWarningAmber } from 'react-icons/md';
import type { CensorScriptRow } from '@/types/screenplay';

export default function CensorEditor({ initialEntries, screenplayTitle, screenplayMeta, didAutoPrefill }: { initialEntries: CensorScriptRow[]; screenplayTitle?: string; screenplayMeta?: string; didAutoPrefill?: boolean }) {
    const [entries, setEntries] = useState<CensorScriptRow[]>(initialEntries || []);
    const [savedNotice, setSavedNotice] = useState(false);
    const [selected, setSelected] = useState<Record<number, boolean>>({});
    const dragIndexRef = React.useRef<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);
    const [showSyncConfirm, setShowSyncConfirm] = useState(false);

    useEffect(() => {
        // Only prefill from initialEntries when either the editor was auto-prefilled
        // on the server (didAutoPrefill=true) or when the current client entries are empty.
        setEntries(prev => {
            if (!prev || prev.length === 0) return initialEntries || [];
            // if there's already user content and this wasn't an auto-prefill, do not overwrite
            if (didAutoPrefill) return initialEntries || [];
            return prev;
        });
        // show saved banner if query param present
        try {
            if (typeof window !== 'undefined') {
                const s = new URLSearchParams(window.location.search);
                if (s.get('saved') === '1') {
                    setSavedNotice(true);
                    // remove param from URL to avoid repeated show
                    const url = new URL(window.location.href);
                    url.searchParams.delete('saved');
                    window.history.replaceState({}, '', url.pathname + url.search);
                }
            }
        } catch (e) { }
    }, [initialEntries]);

    const updateField = (idx: number, key: string, value: string) => {
        setEntries((prev: CensorScriptRow[]) => {
            const copy = (prev || []).slice();
            copy[idx] = { ...(copy[idx] || {}), [key]: value } as CensorScriptRow;
            return copy;
        });
    };

    const addRow = () => {
        setEntries((prev: CensorScriptRow[]) => [...(prev || []), { id: '', tcr: '', tcrStart: '', tcrEnd: '', description: '', dialogue: '', subtitle: '', comment: '', line_number: (prev?.length || 0) + 1 } as CensorScriptRow]);
    };

    const deleteRow = (idx: number) => {
        setEntries((prev: CensorScriptRow[]) => {
            const copy = (prev || []).slice();
            const [removed] = copy.splice(idx, 1);
            // stash removed row for undo by putting it into window (simple approach)
            (window as unknown as {__lastDeletedRow?: {idx: number; row: CensorScriptRow}}).__lastDeletedRow = { idx, row: removed };
            return copy;
        });
    };

    const moveRow = (idx: number, dir: 'up' | 'down') => {
        setEntries((prev: CensorScriptRow[]) => {
            const copy = (prev || []).slice();
            const swapWith = dir === 'up' ? idx - 1 : idx + 1;
            if (swapWith < 0 || swapWith >= copy.length) return copy;
            const tmp = copy[swapWith];
            copy[swapWith] = copy[idx];
            copy[idx] = tmp;
            return copy;
        });
    };

    const validateTcrSingle = (s: string) => {
        const re = /^\d{2}:\d{2}:\d{2}:\d{2}$/;
        return s.trim() === '' || re.test(s.trim());
    };

    const undoDelete = () => {
        const last = (window as unknown as {__lastDeletedRow?: {idx: number; row: CensorScriptRow} | null}).__lastDeletedRow;
        if (!last) return;
        setEntries((prev: CensorScriptRow[]) => {
            const copy = (prev || []).slice();
            copy.splice(last.idx, 0, last.row);
            return copy;
        });
        (window as unknown as {__lastDeletedRow?: null}).__lastDeletedRow = null;
    };

    // TCR mask: auto-insert colons while typing simple numeric groups
    const maskTcrInput = (raw: string) => {
        const digits = raw.replace(/[^0-9]/g, '').slice(0, 8);
        const parts: string[] = [];
        for (let i = 0; i < digits.length; i += 2) parts.push(digits.slice(i, i + 2));
        return parts.join(':');
    };

    // selection helpers
    const toggleSelect = (idx: number) => {
        setSelected(prev => ({ ...(prev || {}), [idx]: !prev[idx] }));
    };

    const deleteSelected = () => {
        setEntries(prev => (prev || []).filter((_, i) => !selected[i]));
        setSelected({});
        (window as unknown as {__lastDeletedRow?: null}).__lastDeletedRow = null; // clear undo stash
    };

    // drag handlers
    const onDragStart = (e: React.DragEvent, idx: number) => {
        dragIndexRef.current = idx;
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(idx)); } catch (err) { }
    };

    const onDragOverRow = (e: React.DragEvent, idx: number) => {
        e.preventDefault();
        setDragOverIndex(idx);
    };

    const onDropRow = (e: React.DragEvent, idx: number) => {
        e.preventDefault();
        const from = dragIndexRef.current ?? Number(e.dataTransfer.getData('text/plain'));
        const to = idx;
        if (from === null || isNaN(from)) return;
        if (from === to) { dragIndexRef.current = null; setDragOverIndex(null); return; }
        setEntries(prev => {
            const copy = (prev || []).slice();
            const [item] = copy.splice(from, 1);
            copy.splice(to, 0, item);
            return copy;
        });
        dragIndexRef.current = null;
        setDragOverIndex(null);
    };

    const onDragEnd = () => { dragIndexRef.current = null; setDragOverIndex(null); };

    if (!entries) return <div>No data</div>;

    return (
        <div className="p-4 bg-white rounded shadow-sm">
            {/* screenplay header */}

            {/* hidden form field 'entries' will be submitted by the parent form
                Ensure we include the current line_number (index + 1) so server-side
                saveCensorBatch persists reordering. */}
            <input type="hidden" name="entries" value={JSON.stringify((entries || []).map((e, i) => ({ ...e, line_number: i + 1 })))} readOnly />

            {/* control area - sticky */}
            <div className="sticky top-0 bg-white z-10 flex justify-between items-center gap-2 mb-3 py-2">
                {screenplayTitle && (
                    <div className="mb-3">
                        <div className="text-lg font-semibold">{screenplayTitle}</div>
                        {screenplayMeta && <div className="text-sm text-gray-500">{screenplayMeta}</div>}
                    </div>
                )}
                <div />
                <div className="flex items-center gap-2">
                    {/* Sync from screenplay button - confirm and submit hidden sync form */}
                    <button type="button" onClick={() => setShowSyncConfirm(true)} className="flex items-center gap-2 px-3 py-1 rounded bg-gray-100 cursor-pointer">
                        <FiRefreshCw />
                        <span className="hidden sm:inline">Sync</span>
                    </button>
                    {/* Save button - submits parent form */}
                    <button type="submit" className="flex items-center gap-2 px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                        <FiSave />
                        <span className="hidden sm:inline">Save</span>
                    </button>
                    <button type="button" onClick={addRow} className="flex items-center gap-2 px-3 py-1 rounded bg-gray-100 cursor-pointer">
                        <FiPlus />
                        <span className="hidden sm:inline">Add Row</span>
                    </button>
                    <button type="button" onClick={deleteSelected} disabled={Object.values(selected).filter(Boolean).length === 0} className="p-2 rounded bg-red-50 text-red-600 disabled:opacity-40 cursor-pointer" title="Delete selected">
                        <FiTrash2 />
                    </button>
                    <button type="button" onClick={async () => {
                        try {
                            const mod = await import('jspdf').catch(() => null);
                            if (!mod || !mod.jsPDF) {
                                // fallback: download JSON if jspdf isn't available
                                const name = (screenplayTitle || 'censor').replace(/[^a-z0-9\-_]/ig, '-').toLowerCase();
                                const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `${name}-censor.json`;
                                document.body.appendChild(a);
                                a.click();
                                a.remove();
                                URL.revokeObjectURL(url);
                                return;
                            }
                            // @ts-expect-error - jsPDF dynamic import type mismatch
                            const { jsPDF } = mod as { jsPDF: { new: (opts: unknown) => unknown } };
                            const doc = new (jsPDF as any)({ unit: 'pt', format: 'a4' });

                            const title = screenplayTitle || 'Censor Export';
                            const meta = screenplayMeta || '';

                            // Page 1: Title and meta
                            doc.setFontSize(16);
                            doc.text(title, 40, 60);
                            doc.setFontSize(12);
                            if (meta) {
                                const metaLines = doc.splitTextToSize(meta, doc.internal.pageSize.getWidth() - 80);
                                doc.text(metaLines, 40, 100);
                            }

                            // Page 2: Table-style export with borders, wrapped text and stacked TCR
                            doc.addPage();
                            doc.setFontSize(11);

                            const pageWidth = doc.internal.pageSize.getWidth();
                            const pageHeight = doc.internal.pageSize.getHeight();
                            const marginLeft = 40;
                            const marginRight = 40;
                            const marginTop = 40;
                            const marginBottom = 40;
                            const usableWidth = pageWidth - marginLeft - marginRight;

                            // Column widths: tuned to match the example (TCR narrow, Description large, Dialogue medium, Subtitle small)
                            const colTcr = 90;
                            const colDesc = 200;
                            const colDial = 160;
                            const colSub = Math.max(usableWidth - (colTcr + colDesc + colDial), 60);
                            const colWidths = [colTcr, colDesc, colDial, colSub];

                            const headers = ['TCR', 'Description', 'Dialogue', 'Subtitle'];
                            const lineHeight = 12;

                            let xStart: number = marginLeft;
                            let y: number = marginTop;

                            const drawHeader = () => {
                                doc.setFontSize(11);
                                doc.setFont('Helvetica', 'bold');
                                let x = xStart;
                                for (let i = 0; i < headers.length; i++) {
                                    const w = colWidths[i];
                                    doc.text(headers[i], x + 4, y + lineHeight);
                                    doc.rect(x, y, w, lineHeight + 6);
                                    x += w;
                                }
                                doc.setFont('Helvetica', 'normal');
                                y += lineHeight + 10;
                            };

                            drawHeader();

                            // iterate rows
                            for (const r of entries || []) {
                                // prepare cell lines
                                const tcrDisplay = [r.tcrStart, r.tcrEnd].filter(Boolean).join(' → ');
                                const tcrLines = (tcrDisplay || '').split('\n').filter(l => l.trim());
                                if (tcrLines.length === 0) tcrLines.push('');

                                const descLines = doc.splitTextToSize(r.description || '', colWidths[1] - 8) as string[];
                                const dialLines = doc.splitTextToSize(r.dialogue || '', colWidths[2] - 8) as string[];
                                const subLines = doc.splitTextToSize(r.subtitle || '', colWidths[3] - 8) as string[];

                                const maxLines = Math.max(tcrLines.length, descLines.length, dialLines.length, subLines.length);
                                const rowHeight = (maxLines * lineHeight) + 8;

                                // page break if needed (leave space for bottom margin)
                                if (y + rowHeight > pageHeight - marginBottom) {
                                    doc.addPage();
                                    y = marginTop;
                                    drawHeader();
                                }

                                // draw cell boxes and text
                                let x = xStart;
                                // TCR
                                doc.rect(x, y, colWidths[0], rowHeight);
                                doc.text(tcrLines, x + 4, y + lineHeight);
                                x += colWidths[0];

                                // Description
                                doc.rect(x, y, colWidths[1], rowHeight);
                                doc.text(descLines, x + 4, y + lineHeight);
                                x += colWidths[1];

                                // Dialogue
                                doc.rect(x, y, colWidths[2], rowHeight);
                                doc.text(dialLines, x + 4, y + lineHeight);
                                x += colWidths[2];

                                // Subtitle
                                doc.rect(x, y, colWidths[3], rowHeight);
                                doc.text(subLines, x + 4, y + lineHeight);

                                y += rowHeight + 4; // spacing after row
                            }

                            (doc as { save: (filename: string) => void }).save(`${(screenplayTitle || 'censor').replace(/[^a-z0-9\-_]/ig, '-').toLowerCase()}-censor.pdf`);
                        } catch (e) { console.error(e); }
                    }} className="p-2 rounded bg-gray-50 text-gray-600 cursor-pointer" title="Download PDF">
                        <FiDownload />
                    </button>
                </div>
            </div>

            {/* Sync confirmation modal */}
            {showSyncConfirm && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
                    <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded bg-yellow-100 text-yellow-800"><MdOutlineWarningAmber size={24} /></div>
                            <div>
                                <div className="font-semibold">Sync from screenplay</div>
                                <div className="text-sm text-gray-600">This will reset your current censor progress. Are you sure you want to continue?</div>
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end gap-2">
                            <button onClick={() => setShowSyncConfirm(false)} className="px-3 py-1 rounded bg-gray-100">Cancel</button>
                            <button onClick={() => {
                                try {
                                    const f = document.getElementById('sync-from-screenplay-form') as HTMLFormElement | null;
                                    if (f) f.requestSubmit();
                                } catch (e) {}
                            }} className="px-3 py-1 rounded bg-white text-blue-600 border border-blue-100">Confirm sync</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="overflow-auto">
                <table className="w-full table-fixed border-collapse">
                    <thead>
                        <tr className="text-left text-sm text-gray-600">
                            <th className="w-10 p-2"> </th>
                            <th className="w-44 p-2">TCR</th>
                            <th className="p-2">Description</th>
                            <th className="p-2">Dialogue</th>
                            <th className="p-2">Subtitle</th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map((e, i) => (
                            <tr key={i} className={`align-top ${dragOverIndex === i ? 'bg-blue-50' : ''} hover:cursor-move`} draggable onDragStart={(ev) => onDragStart(ev, i)} onDragOver={(ev) => onDragOverRow(ev, i)} onDrop={(ev) => onDropRow(ev, i)} onDragEnd={onDragEnd}>
                                <td className="p-2 align-top">
                                    <input type="checkbox" checked={!!selected[i]} onChange={() => toggleSelect(i)} />
                                </td>
                                <td className="p-2 align-top">
                                    <div className="flex items-start gap-2">
                                        <div className="flex flex-col gap-1 w-full">
                                            <input value={e.tcrStart || ''} onChange={(ev) => updateField(i, 'tcrStart', maskTcrInput(ev.target.value))} className={`w-full p-1 text-sm bg-transparent border-0 focus:outline-none ${!validateTcrSingle(e.tcrStart || '') ? 'ring-1 ring-red-200' : ''}`} placeholder="00:01:10:00" />
                                            <input value={e.tcrEnd || ''} onChange={(ev) => updateField(i, 'tcrEnd', maskTcrInput(ev.target.value))} className={`w-full p-1 text-sm bg-transparent border-0 focus:outline-none ${!validateTcrSingle(e.tcrEnd || '') ? 'ring-1 ring-red-200' : ''}`} placeholder="00:03:35:09" />
                                        </div>
                                    </div>
                                </td>
                                <td className="p-2 border-b">
                                    <textarea value={e.description || ''} onChange={(ev) => updateField(i, 'description', ev.target.value)} className="w-full p-1 text-sm bg-transparent border-0 focus:outline-none" rows={3} />
                                </td>
                                <td className="p-2 border-b">
                                    <textarea value={e.dialogue || ''} onChange={(ev) => updateField(i, 'dialogue', ev.target.value)} className="w-full p-1 text-sm bg-transparent border-0 focus:outline-none" rows={3} />
                                </td>
                                <td className="p-2 border-b">
                                    <textarea value={e.subtitle || ''} onChange={(ev) => updateField(i, 'subtitle', ev.target.value)} className="w-full p-1 text-sm bg-transparent border-0 focus:outline-none" rows={3} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
