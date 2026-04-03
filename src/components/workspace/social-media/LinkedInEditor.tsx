// components/workspace/social-media/LinkedInEditor.tsx
// EXACT copy of Doc 14 — adapted to types/package.ts LinkedInContent

import { FileText, Video, FileUp, BarChart3 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { LinkedInContent } from '@/types/package';

interface LinkedInEditorProps {
  config: LinkedInContent;
  onUpdate: (config: LinkedInContent) => void;
}

export function LinkedInEditor({ config, onUpdate }: LinkedInEditorProps) {
  const updateConfig = (updates: Partial<LinkedInContent>) => {
    onUpdate({ ...config, ...updates });
  };

  return (
    <div className="space-y-3">
      {/* 1. Total Posts */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Total Posts in Package</label>
            <input type="number" min="1"
              value={config.totalCount}
              onChange={(e) => updateConfig({ totalCount: parseInt(e.target.value) || 1 })}
              disabled={config.onDemand}
              className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100"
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

      {/* 2. Articles */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Articles</h3>
          </div>
          <Switch checked={config.articles > 0} onCheckedChange={(v) => updateConfig({ articles: v ? 5 : 0 })} />
        </div>
        {config.articles > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Articles</label>
              <input type="number" min="1" value={config.articles}
                onChange={(e) => updateConfig({ articles: parseInt(e.target.value) || 1 })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <textarea rows={2} value={config.articleDescription || ''}
                onChange={(e) => updateConfig({ articleDescription: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none" />
            </div>
          </div>
        )}
      </div>

      {/* 3. Polls */}
      <div className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-[#4880FF]" />
            <h3 className="text-xs text-gray-900">Polls</h3>
          </div>
          <Switch checked={config.polls > 0} onCheckedChange={(v) => updateConfig({ polls: v ? 3 : 0 })} />
        </div>
        {config.polls > 0 && (
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Number of Polls</label>
              <input type="number" min="1" value={config.polls}
                onChange={(e) => updateConfig({ polls: parseInt(e.target.value) || 1 })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <textarea rows={2} value={config.pollDescription || ''}
                onChange={(e) => updateConfig({ pollDescription: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
