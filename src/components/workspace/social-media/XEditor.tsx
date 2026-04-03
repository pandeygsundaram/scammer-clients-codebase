// components/workspace/social-media/XEditor.tsx
// EXACT copy of Doc 16 — adapted to types/package.ts TwitterContent

import { Twitter, MessageSquare, Radio } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { TwitterContent } from '@/types/package';

interface XEditorProps {
  config: TwitterContent;
  onUpdate: (config: TwitterContent) => void;
}

export function XEditor({ config, onUpdate }: XEditorProps) {
  const updateConfig = (updates: Partial<TwitterContent>) => {
    onUpdate({ ...config, ...updates });
  };

  return (
    <div className="space-y-3">
      {/* 1. Total Tweets */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Total Tweets in Package</label>
            <input type="number" min="1"
              value={config.totalCount}
              onChange={(e) => updateConfig({ totalCount: parseInt(e.target.value) || 1 })}
              disabled={config.onDemand}
              className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Tweets as per Demand</label>
            <div className="flex items-center h-full">
              <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg w-full">
                <Switch checked={config.onDemand} onCheckedChange={(v) => updateConfig({ onDemand: v })} />
                <span className="text-xs text-gray-900">{config.onDemand ? 'Enabled' : 'Disabled'}</span>
              </div>
            </div>
          </div>
        </div>
        <p className="text-[10px] text-gray-500 mt-1.5">
          {config.onDemand ? 'Tweet count will be flexible based on client requirements' : 'Package includes a fixed number of tweets'}
        </p>
      </div>

      {/* 2. Regular Tweets */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Twitter className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Regular Tweets</h3>
          </div>
          <Switch checked={config.tweets > 0} onCheckedChange={(v) => updateConfig({ tweets: v ? 25 : 0 })} />
        </div>
        {config.tweets > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Tweets</label>
              <input type="number" min="1" value={config.tweets}
                onChange={(e) => updateConfig({ tweets: parseInt(e.target.value) || 1 })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <textarea rows={2} value={config.tweetDescription || ''}
                onChange={(e) => updateConfig({ tweetDescription: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none" />
            </div>
          </div>
        )}
      </div>

      {/* 3. Threads */}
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
              <input type="number" min="1" value={config.threads}
                onChange={(e) => updateConfig({ threads: parseInt(e.target.value) || 1 })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <textarea rows={2} value={config.threadDescription || ''}
                onChange={(e) => updateConfig({ threadDescription: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none" />
            </div>
          </div>
        )}
      </div>

      {/* 4. Spaces */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Spaces</h3>
          </div>
          <Switch checked={config.spaces > 0} onCheckedChange={(v) => updateConfig({ spaces: v ? 3 : 0 })} />
        </div>
        {config.spaces > 0 && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Number of Spaces</label>
                <input type="number" min="1" value={config.spaces}
                  onChange={(e) => updateConfig({ spaces: parseInt(e.target.value) || 1 })}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Duration (minutes)</label>
                <input type="number" min="1" value={config.spaceDuration}
                  onChange={(e) => updateConfig({ spaceDuration: parseInt(e.target.value) || 1 })}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <textarea rows={2} value={config.spaceDescription || ''}
                onChange={(e) => updateConfig({ spaceDescription: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
