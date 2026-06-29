'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { CloudUpload, LayoutGrid, List, ImageIcon, AlertCircle, Trash2, Images } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import apiClient from '@/lib/api-client';

interface MediaImage {
  id: string;
  url: string;
  name: string;
  status: 'uploaded' | 'pending' | 'error';
}

interface MediaAssetsModalProps {
  elementId: string;
  elementName: string;
  onClose: () => void;
}

export function MediaAssetsModal({ elementId, elementName, onClose }: MediaAssetsModalProps) {
  const [images, setImages] = useState<MediaImage[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isDragging, setIsDragging] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiClient.get(`/api/breakdown/elements/${elementId}/image/`) as unknown;
        const arr = Array.isArray(data) ? data : [];
        setImages(arr.map((img: Record<string, string>) => ({
          id: img.id ?? img.url,
          url: img.url ?? img.image ?? '',
          name: img.name ?? img.filename ?? 'Image',
          status: 'uploaded' as const,
        })));
      } catch {
        // no images yet
      }
    })();
  }, [elementId]);

  const uploadFile = useCallback(async (file: File) => {
    const tempId = `pending-${Date.now()}-${Math.random()}`;
    setImages(prev => [...prev, { id: tempId, url: '', name: file.name, status: 'pending' }]);
    try {
      const formData = new FormData();
      formData.append('image[0]', file);
      const result = await apiClient.patch(
        `/api/breakdown/elements/${elementId}/image/`,
        formData
      ) as Record<string, string>;
      const url = result?.url ?? result?.image ?? URL.createObjectURL(file);
      setImages(prev =>
        prev.map(img =>
          img.id === tempId
            ? { id: result?.id ?? tempId, url, name: file.name, status: 'uploaded' }
            : img
        )
      );
    } catch (err) {
      console.error('Upload failed:', err);
      setImages(prev =>
        prev.map(img =>
          img.id === tempId ? { ...img, status: 'error' } : img
        )
      );
    }
  }, [elementId]);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (file.size <= 5 * 1024 * 1024) uploadFile(file);
    });
  }, [uploadFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDelete = useCallback(async (imageId: string) => {
    setDeletingId(imageId);
    setDeleteError(null);
    try {
      await apiClient.delete(`/api/breakdown/elements/${elementId}/image/`, {
        data: { images: [imageId] },
      });
      setImages(prev => prev.filter(img => img.id !== imageId));
    } catch (err) {
      console.error('Delete failed:', err);
      setDeleteError('Failed to delete image. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }, [elementId]);

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[894px] max-w-[896px] sm:max-w-[896px] max-h-[870px] flex flex-col p-0 gap-0 rounded-lg border overflow-hidden">
        <VisuallyHidden><DialogTitle>Media Assets – {elementName}</DialogTitle></VisuallyHidden>
        {/* Header */}
        <div className="flex items-start justify-between h-[113px] pt-10 pr-10 pb-6 pl-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
              <Images className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Media Assets</p>
              <h2 className="text-xl font-bold text-gray-900">{elementName}</h2>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex flex-col h-[470.5px] pr-10 pb-10 pl-10 gap-10">
          {/* Upload zone */}
          <div
            onDrop={handleDrop}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl py-8 px-6 flex flex-col items-center gap-3 cursor-pointer transition-colors ${
              isDragging
                ? 'border-blue-400 bg-blue-50'
                : 'border-gray-200 bg-gray-50/80 hover:border-gray-300 hover:bg-gray-100/50'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <CloudUpload className="w-6 h-6 text-blue-500" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-800">Upload New Assets</p>
              <p className="text-sm text-gray-500 mt-1 max-w-xs">
                Drag and drop high-res images here or{' '}
                <span className="text-blue-600 font-semibold underline underline-offset-2">browse files.</span>
                {' '}Max size 5MB per file.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={e => handleFiles(e.target.files)}
            />
          </div>

          {/* Library */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Library ({images.length} {images.length === 1 ? 'Item' : 'Items'})
              </span>
              <div className="flex items-center gap-0.5 border border-gray-200 rounded-lg p-0.5">
                <button
                  onClick={e => { e.stopPropagation(); setViewMode('grid'); }}
                  className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-gray-100 text-gray-700' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={e => { e.stopPropagation(); setViewMode('list'); }}
                  className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-gray-100 text-gray-700' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {deleteError && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2 mb-3">{deleteError}</p>
            )}

            {images.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8 italic">No assets uploaded yet.</p>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-4 gap-3">
                {images.map(img => (
                  <div key={img.id} className="group relative">
                    <div className={`aspect-square rounded-lg overflow-hidden border ${img.status === 'error' ? 'bg-red-50 border-red-200' : 'bg-gray-100 border-gray-200'}`}>
                      {img.status === 'pending' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5">
                          <ImageIcon className="w-6 h-6 text-gray-300" />
                          <span className="text-[10px] text-gray-400 font-medium">Pending</span>
                        </div>
                      ) : img.status === 'error' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5">
                          <AlertCircle className="w-6 h-6 text-red-400" />
                          <span className="text-[10px] text-red-400 font-medium">Upload failed</span>
                        </div>
                      ) : (
                        <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    {/* Delete button on hover */}
                    {img.status === 'uploaded' && (
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(img.id); }}
                        disabled={deletingId === img.id}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 hover:bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all disabled:opacity-50"
                        title="Delete image"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    <p className="text-[10px] text-gray-500 mt-1.5 truncate uppercase font-medium tracking-wide">
                      {img.name}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1.5">
                {images.map(img => (
                  <div key={img.id} className={`flex items-center gap-3 px-3 py-2 rounded-lg border group ${img.status === 'error' ? 'border-red-200 bg-red-50' : 'border-gray-100 hover:bg-gray-50'}`}>
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                      {img.status === 'pending' ? (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-4 h-4 text-gray-300" />
                        </div>
                      ) : img.status === 'error' ? (
                        <div className="w-full h-full flex items-center justify-center">
                          <AlertCircle className="w-4 h-4 text-red-400" />
                        </div>
                      ) : (
                        <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <span className="flex-1 text-sm text-gray-700 truncate">{img.name}</span>
                    {img.status === 'pending' && <span className="text-xs text-gray-400 shrink-0">Uploading…</span>}
                    {img.status === 'error' && <span className="text-xs text-red-400 shrink-0">Upload failed</span>}
                    {img.status === 'uploaded' && (
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(img.id); }}
                        disabled={deletingId === img.id}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all disabled:opacity-30"
                        title="Delete image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end h-[81px] pt-4 pr-10 pb-6 pl-10 gap-4 border-t border-gray-200 shrink-0">
          <button
            onClick={onClose}
            className="text-xs font-bold text-gray-500 uppercase tracking-widest hover:text-gray-700 transition-colors px-2"
          >
            Cancel
          </button>
          <Button variant="brand" onClick={onClose} className="px-8 text-xs font-bold uppercase tracking-widest">
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
