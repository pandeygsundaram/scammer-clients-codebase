// components/workspace/social-media/YouTubeEditor.tsx
// EXACT copy of Doc 17 — adapted to use types/package.ts YouTubeContent type

import { useState } from 'react';
import { Video, MessageSquare, Radio, Plus, Trash2, FolderPlus } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { YouTubeContent, EventSection, EventItem } from '@/types/package';

interface YouTubeEditorProps {
  config: YouTubeContent;
  onUpdate: (config: YouTubeContent) => void;
}

export function YouTubeEditor({ config, onUpdate }: YouTubeEditorProps) {
  const [newEventLabel, setNewEventLabel] = useState<Record<string, string>>({});
  const [newSectionName, setNewSectionName] = useState('');

  const updateConfig = (updates: Partial<YouTubeContent>) => {
    onUpdate({ ...config, ...updates });
  };

  // eventSections live on the top-level Package, not YouTubeContent
  // We pass them through via a parallel prop — but since Doc 13 passes
  // them as part of a wrapper, we expose them here as a passthrough:
  // For now mirror Doc 17 structure exactly.

  return (
    <div className="space-y-3">
      {/* 1. Video Count Configuration */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Total Videos in Package</label>
            <input
              type="number"
              min="1"
              value={config.totalCount}
              onChange={(e) => updateConfig({ totalCount: parseInt(e.target.value) || 1 })}
              disabled={config.onDemand}
              className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Videos as per Demand</label>
            <div className="flex items-center h-full">
              <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg w-full">
                <Switch
                  checked={config.onDemand}
                  onCheckedChange={(v) => updateConfig({ onDemand: v })}
                />
                <span className="text-xs text-gray-900">
                  {config.onDemand ? 'Unlimited video' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>
        <p className="text-[10px] text-gray-500 mt-1.5">
          {config.onDemand
            ? 'Video count will be flexible based on client requirements'
            : 'Package includes a fixed number of videos'}
        </p>
      </div>

      {/* 2. Exclusive Interview */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Exclusive Interview</h3>
          </div>
          <Switch
            checked={config.interviews > 0}
            onCheckedChange={(v) => updateConfig({ interviews: v ? 3 : 0 })}
          />
        </div>
        {config.interviews > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <textarea
                value={config.interviewDescription || ''}
                onChange={(e) => updateConfig({ interviewDescription: e.target.value })}
                rows={2}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none"
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Min (mins)</label>
                <input type="number" min="1"
                  value={config.minDuration ?? 40}
                  onChange={(e) => updateConfig({ minDuration: parseInt(e.target.value) || 1 })}
                  className="w-full px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Max (mins)</label>
                <input type="number" min="1"
                  value={config.maxDuration ?? 50}
                  onChange={(e) => updateConfig({ maxDuration: parseInt(e.target.value) || 1 })}
                  className="w-full px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Min Cast</label>
                <input type="number" min="1"
                  value={config.minCast ?? 5}
                  onChange={(e) => updateConfig({ minCast: parseInt(e.target.value) || 1 })}
                  className="w-full px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Max Cast</label>
                <input type="number" min="1"
                  value={config.maxCast ?? 10}
                  onChange={(e) => updateConfig({ maxCast: parseInt(e.target.value) || 1 })}
                  className="w-full px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Interviews</label>
              <input type="number" min="1"
                value={config.interviews}
                onChange={(e) => updateConfig({ interviews: parseInt(e.target.value) || 1 })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. L Bands */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">L Bands</h3>
          </div>
          <Switch
            checked={config.lBands > 0}
            onCheckedChange={(v) => updateConfig({ lBands: v ? 8 : 0 })}
          />
        </div>
        {config.lBands > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of L Bands</label>
              <input type="number" min="1"
                value={config.lBands}
                onChange={(e) => updateConfig({ lBands: parseInt(e.target.value) || 1 })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <textarea
                value={config.lBandDescription || ''}
                onChange={(e) => updateConfig({ lBandDescription: e.target.value })}
                rows={2}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Community Posts */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Community Posts</h3>
          </div>
          <Switch
            checked={config.communityPosts > 0}
            onCheckedChange={(v) => updateConfig({ communityPosts: v ? 15 : 0 })}
          />
        </div>
        {config.communityPosts > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Posts</label>
              <input type="number" min="1"
                value={config.communityPosts}
                onChange={(e) => updateConfig({ communityPosts: parseInt(e.target.value) || 1 })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <textarea
                value={config.communityPostDescription || ''}
                onChange={(e) => updateConfig({ communityPostDescription: e.target.value })}
                rows={2}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
