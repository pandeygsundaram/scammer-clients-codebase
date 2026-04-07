// components/workspace/social-media/YouTubeEditor.tsx
// EXACT copy of Doc 17 — adapted to use types/package.ts YouTubeContent type

import { Video, MessageSquare, Radio } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { YouTubeContent } from '@/types/package';

interface YouTubeEditorProps {
  config: YouTubeContent;
  onUpdate: (config: YouTubeContent) => void;
}

const editorControlClass =
  'rounded-lg border-gray-300 bg-white text-gray-900 focus-visible:border-[var(--button-blue)] focus-visible:ring-[var(--button-blue)]/25';

export function YouTubeEditor({ config, onUpdate }: YouTubeEditorProps) {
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
            <Input
              type="number"
              min={1}
              value={config.totalCount}
              onChange={(e) => updateConfig({ totalCount: parseInt(e.target.value) || 1 })}
              disabled={config.onDemand}
              variant="surface"
              inputSize="sm"
              className={`w-full text-sm ${editorControlClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50`}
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
              <Textarea
                value={config.interviewDescription || ''}
                onChange={(e) => updateConfig({ interviewDescription: e.target.value })}
                rows={2}
                className={`min-h-[52px] resize-none text-xs ${editorControlClass}`}
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Min (mins)</label>
                <Input
                  type="number"
                  min={1}
                  value={config.minDuration ?? 40}
                  onChange={(e) => updateConfig({ minDuration: parseInt(e.target.value) || 1 })}
                  variant="surface"
                  inputSize="sm"
                  className={`w-full text-sm ${editorControlClass}`}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Max (mins)</label>
                <Input
                  type="number"
                  min={1}
                  value={config.maxDuration ?? 50}
                  onChange={(e) => updateConfig({ maxDuration: parseInt(e.target.value) || 1 })}
                  variant="surface"
                  inputSize="sm"
                  className={`w-full text-sm ${editorControlClass}`}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Min Cast</label>
                <Input
                  type="number"
                  min={1}
                  value={config.minCast ?? 5}
                  onChange={(e) => updateConfig({ minCast: parseInt(e.target.value) || 1 })}
                  variant="surface"
                  inputSize="sm"
                  className={`w-full text-sm ${editorControlClass}`}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Max Cast</label>
                <Input
                  type="number"
                  min={1}
                  value={config.maxCast ?? 10}
                  onChange={(e) => updateConfig({ maxCast: parseInt(e.target.value) || 1 })}
                  variant="surface"
                  inputSize="sm"
                  className={`w-full text-sm ${editorControlClass}`}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Interviews</label>
              <Input
                type="number"
                min={1}
                value={config.interviews}
                onChange={(e) => updateConfig({ interviews: parseInt(e.target.value) || 1 })}
                variant="surface"
                inputSize="sm"
                className={`w-full text-sm ${editorControlClass}`}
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
              <Input
                type="number"
                min={1}
                value={config.lBands}
                onChange={(e) => updateConfig({ lBands: parseInt(e.target.value) || 1 })}
                variant="surface"
                inputSize="sm"
                className={`w-full text-sm ${editorControlClass}`}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <Textarea
                value={config.lBandDescription || ''}
                onChange={(e) => updateConfig({ lBandDescription: e.target.value })}
                rows={2}
                className={`min-h-[52px] resize-none text-xs ${editorControlClass}`}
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
              <Input
                type="number"
                min={1}
                value={config.communityPosts}
                onChange={(e) => updateConfig({ communityPosts: parseInt(e.target.value) || 1 })}
                variant="surface"
                inputSize="sm"
                className={`w-full text-sm ${editorControlClass}`}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <Textarea
                value={config.communityPostDescription || ''}
                onChange={(e) => updateConfig({ communityPostDescription: e.target.value })}
                rows={2}
                className={`min-h-[52px] resize-none text-xs ${editorControlClass}`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}