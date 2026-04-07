// components/workspace/social-media/MetaEditor.tsx
// EXACT copy of Doc 15 — adapted to types/package.ts MetaContent

import { Instagram, Facebook, Video, Images, MessageSquare } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MetaContent } from '@/types/package';

interface MetaEditorProps {
  config: MetaContent;
  onUpdate: (config: MetaContent) => void;
}

const editorControlClass =
  'rounded-lg border-gray-300 bg-white text-gray-900 focus-visible:border-[var(--button-blue)] focus-visible:ring-[var(--button-blue)]/25';

export function MetaEditor({ config, onUpdate }: MetaEditorProps) {
  const updateConfig = (updates: Partial<MetaContent>) => {
    onUpdate({ ...config, ...updates });
  };

  return (
    <div className="space-y-3">
      {/* 1. Total Posts */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Total Posts in Package</label>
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
            <label className="block text-xs text-gray-600 mb-1">Posts as per Demand</label>
            <div className="flex items-center h-full">
              <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg w-full">
                <Switch checked={config.onDemand} onCheckedChange={(v) => updateConfig({ onDemand: v })} />
                <span className="text-xs text-gray-900">{config.onDemand ? 'Enabled' : 'Disabled'}</span>
              </div>
            </div>
          </div>
        </div>
        <p className="text-[10px] text-gray-500 mt-1.5">
          {config.onDemand ? 'Post count will be flexible based on client requirements' : 'Package includes a fixed number of posts'}
        </p>
      </div>

      {/* 2. Stories */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Instagram className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Stories</h3>
          </div>
          <Switch checked={config.stories > 0} onCheckedChange={(v) => updateConfig({ stories: v ? 20 : 0 })} />
        </div>
        {config.stories > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Stories</label>
              <Input
                type="number"
                min={1}
                value={config.stories}
                onChange={(e) => updateConfig({ stories: parseInt(e.target.value) || 1 })}
                variant="surface"
                inputSize="sm"
                className={`w-full text-sm ${editorControlClass}`}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <Textarea
                rows={2}
                value={config.storyDescription || ''}
                onChange={(e) => updateConfig({ storyDescription: e.target.value })}
                className={`min-h-[52px] resize-none text-xs ${editorControlClass}`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. Feed Posts */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Facebook className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Feed Posts</h3>
          </div>
          <Switch checked={config.feedPosts > 0} onCheckedChange={(v) => updateConfig({ feedPosts: v ? 12 : 0 })} />
        </div>
        {config.feedPosts > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Feed Posts</label>
              <Input
                type="number"
                min={1}
                value={config.feedPosts}
                onChange={(e) => updateConfig({ feedPosts: parseInt(e.target.value) || 1 })}
                variant="surface"
                inputSize="sm"
                className={`w-full text-sm ${editorControlClass}`}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <Textarea
                rows={2}
                value={config.feedDescription || ''}
                onChange={(e) => updateConfig({ feedDescription: e.target.value })}
                className={`min-h-[52px] resize-none text-xs ${editorControlClass}`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Carousel Posts */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Images className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Carousel Posts</h3>
          </div>
          <Switch checked={config.carousels > 0} onCheckedChange={(v) => updateConfig({ carousels: v ? 6 : 0 })} />
        </div>
        {config.carousels > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Carousel Posts</label>
              <Input
                type="number"
                min={1}
                value={config.carousels}
                onChange={(e) => updateConfig({ carousels: parseInt(e.target.value) || 1 })}
                variant="surface"
                inputSize="sm"
                className={`w-full text-sm ${editorControlClass}`}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <Textarea
                rows={2}
                value={config.carouselDescription || ''}
                onChange={(e) => updateConfig({ carouselDescription: e.target.value })}
                className={`min-h-[52px] resize-none text-xs ${editorControlClass}`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. Reels */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Reels</h3>
          </div>
          <Switch checked={config.reels > 0} onCheckedChange={(v) => updateConfig({ reels: v ? 8 : 0 })} />
        </div>
        {config.reels > 0 && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Number of Reels</label>
                <Input
                  type="number"
                  min={1}
                  value={config.reels}
                  onChange={(e) => updateConfig({ reels: parseInt(e.target.value) || 1 })}
                  variant="surface"
                  inputSize="sm"
                  className={`w-full text-sm ${editorControlClass}`}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Duration (seconds)</label>
                <Input
                  type="number"
                  min={1}
                  value={config.reelDuration}
                  onChange={(e) => updateConfig({ reelDuration: parseInt(e.target.value) || 1 })}
                  variant="surface"
                  inputSize="sm"
                  className={`w-full text-sm ${editorControlClass}`}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <Textarea
                rows={2}
                value={config.reelDescription || ''}
                onChange={(e) => updateConfig({ reelDescription: e.target.value })}
                className={`min-h-[52px] resize-none text-xs ${editorControlClass}`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 6. Threads */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Threads</h3>
          </div>
          <Switch checked={config.threads > 0} onCheckedChange={(v) => updateConfig({ threads: v ? 5 : 0 })} />
        </div>
        {config.threads > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Threads</label>
              <Input
                type="number"
                min={1}
                value={config.threads}
                onChange={(e) => updateConfig({ threads: parseInt(e.target.value) || 1 })}
                variant="surface"
                inputSize="sm"
                className={`w-full text-sm ${editorControlClass}`}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <Textarea
                rows={2}
                value={config.threadDescription || ''}
                onChange={(e) => updateConfig({ threadDescription: e.target.value })}
                className={`min-h-[52px] resize-none text-xs ${editorControlClass}`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
