// components/workspace/social-media/PackageDrawer.tsx
// EXACT visual match of Doc 13 (PackageEditor) + screenshots
// Uses YouTubeEditor, MetaEditor, XEditor, LinkedInEditor from Docs 14-17

import { useState, useEffect } from 'react';
import {
  X, Save, Youtube, Facebook, Instagram, Twitter, Linkedin,
  IndianRupee, Package, CheckCircle2, Video, MessageSquare,
  Radio, FileText, FileUp, BarChart3, AtSign, Info,
  Scissors, ArrowRight, EyeOff, Plus, Trash2, FolderPlus,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Package as PkgType, PlatformType, createDefaultPackage, EventSection } from '@/types/package';
import { YouTubeEditor } from './YouTubeEditor';
import { MetaEditor } from './MetaEditor';
import { XEditor } from './XEditor';
import { LinkedInEditor } from './LinkedInEditor';
import { cn } from '@/lib/utils';

interface PackageDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  package_?: PkgType | null;
  onSave: (pkg: Omit<PkgType, 'id' | 'createdAt' | 'updatedAt'>) => void;
  mode: 'create' | 'edit';
}

/* ── Right-panel preview (exact Doc 13 right side) ─────────────────────────── */
function LivePreviewPanel({
  draft,
  activeSection,
  setActiveSection,
}: {
  draft: Omit<PkgType, 'id' | 'createdAt' | 'updatedAt'>;
  activeSection: PlatformType;
  setActiveSection: (s: PlatformType) => void;
}) {
  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-3">

        {/* Preview Header */}
        <div className="pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <h3 className="text-sm font-semibold text-gray-900">Live Preview</h3>
            </div>
            <span className="px-2 py-0.5 bg-green-50 border border-green-200 text-green-700 rounded-full text-xs font-medium">
              Real-time
            </span>
          </div>
          <p className="text-xs text-gray-500">Updates automatically as you edit</p>
        </div>

        {/* Platform tabs — preview */}
        <div className="flex gap-1.5 flex-wrap">
          {draft.platforms.youtube && (
            <button onClick={() => setActiveSection('youtube')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all ${activeSection === 'youtube' ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              <Youtube className="w-3.5 h-3.5" /> YouTube
            </button>
          )}
          {draft.platforms.meta && (
            <button onClick={() => setActiveSection('meta')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all ${activeSection === 'meta' ? 'bg-blue-50 border border-blue-200 text-blue-700' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              <div className="flex gap-0.5"><Facebook className="w-3.5 h-3.5" /><Instagram className="w-3.5 h-3.5" /><AtSign className="w-3.5 h-3.5" /></div> Meta
            </button>
          )}
          {draft.platforms.twitter && (
            <button onClick={() => setActiveSection('twitter')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all ${activeSection === 'twitter' ? 'bg-gray-100 border border-gray-300 text-gray-900' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              <Twitter className="w-3.5 h-3.5" /> X
            </button>
          )}
          {draft.platforms.linkedin && (
            <button onClick={() => setActiveSection('linkedin')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all ${activeSection === 'linkedin' ? 'bg-gray-100 border border-gray-300 text-gray-900' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              <Linkedin className="w-3.5 h-3.5" /> LinkedIn
            </button>
          )}
          {!draft.platforms.youtube && !draft.platforms.meta && !draft.platforms.twitter && !draft.platforms.linkedin && (
            <div className="text-xs text-gray-500 py-1.5">No platforms enabled</div>
          )}
        </div>

        {/* Package card preview */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <div className="p-3 border-b border-gray-100 bg-gray-50/30">
            <div className="flex justify-between items-start mb-1.5">
              <h4 className="text-sm font-semibold text-gray-900 leading-tight">{draft.name || 'Untitled Package'}</h4>
              <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ml-2', draft.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
                {draft.status === 'active' ? 'Active' : 'Hidden'}
              </span>
            </div>
            <div className="flex items-baseline gap-1 mb-1.5">
              <span className="text-lg font-bold text-gray-900">₹{draft.price.toLocaleString('en-IN')}</span>
              <span className="text-xs text-gray-500">/ package</span>
            </div>
            <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{draft.description || 'No description provided'}</p>
          </div>

          <div className="p-3">
            {/* YouTube preview */}
            {activeSection === 'youtube' && draft.platforms.youtube && (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Youtube className="w-4 h-4 text-red-600" />
                  <h3 className="text-sm font-semibold text-gray-900">YouTube Content</h3>
                </div>
                {draft.platforms.meta && (
                  <div className="bg-gradient-to-r from-purple-50 to-white border border-purple-100 rounded-lg p-3 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-purple-100/50 rounded-full -mr-8 -mt-8 blur-xl group-hover:bg-purple-200/50 transition-colors" />
                    <div className="relative flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg border border-purple-100 shadow-sm shrink-0"><Scissors className="w-4 h-4 text-purple-600" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h5 className="text-xs font-bold text-gray-900">Repurposing Active</h5>
                          <span className="text-[10px] font-bold px-1.5 py-0 bg-purple-100 text-purple-700 rounded-full uppercase tracking-wide">Popular</span>
                        </div>
                        <p className="text-xs text-gray-500 leading-snug">Interviews cut into 60-150s clips for <span className="font-medium text-gray-700">Meta & X</span></p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="bg-gray-50/80 border border-gray-200 rounded-lg p-3">
                  <h5 className="text-xs font-semibold text-gray-900 mb-2 flex items-center gap-1.5"><Package className="w-3.5 h-3.5 text-gray-500" /> Core Deliverables</h5>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                    <div className="bg-white p-2 rounded-md border border-gray-100 shadow-sm flex items-start gap-2 hover:shadow-md transition-shadow">
                      <div className="p-1 bg-red-50 text-red-600 rounded shrink-0"><Video className="w-3.5 h-3.5" /></div>
                      <div>
                        <p className="text-xs font-semibold text-gray-900 leading-tight">{draft.youtubeContent.onDemand ? 'Unlimited video' : `${draft.youtubeContent.totalCount} Videos`}</p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-snug">{draft.youtubeContent.onDemand ? 'Flexible count' : 'High-quality production'}</p>
                      </div>
                    </div>
                    {draft.youtubeContent.interviews > 0 && (
                      <div className="bg-white p-2 rounded-md border border-gray-100 shadow-sm flex items-start gap-2 hover:shadow-md transition-shadow">
                        <div className="p-1 bg-orange-50 text-orange-600 rounded shrink-0"><MessageSquare className="w-3.5 h-3.5" /></div>
                        <div>
                          <p className="text-xs font-semibold text-gray-900 leading-tight">{draft.youtubeContent.interviews} Interview{draft.youtubeContent.interviews !== 1 ? 's' : ''}</p>
                          <p className="text-xs text-gray-500 mt-0.5 leading-snug">{draft.youtubeContent.minDuration ?? 40}-{draft.youtubeContent.maxDuration ?? 50} min • {draft.youtubeContent.minCast ?? 5}-{draft.youtubeContent.maxCast ?? 10} cast</p>
                          {draft.youtubeContent.interviewDescription && <p className="text-xs text-gray-400 mt-0.5 italic line-clamp-1">{draft.youtubeContent.interviewDescription}</p>}
                        </div>
                      </div>
                    )}
                    {draft.youtubeContent.lBands > 0 && (
                      <div className="bg-white p-2 rounded-md border border-gray-100 shadow-sm flex items-start gap-2 hover:shadow-md transition-shadow">
                        <div className="p-1 bg-purple-50 text-purple-600 rounded shrink-0"><Radio className="w-3.5 h-3.5" /></div>
                        <div>
                          <p className="text-xs font-semibold text-gray-900 leading-tight">{draft.youtubeContent.lBands} L-Bands</p>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">Broadcast graphics</p>
                        </div>
                      </div>
                    )}
                    {draft.youtubeContent.communityPosts > 0 && (
                      <div className="bg-white p-2 rounded-md border border-gray-100 shadow-sm flex items-start gap-2 hover:shadow-md transition-shadow">
                        <div className="p-1 bg-blue-50 text-blue-600 rounded shrink-0"><MessageSquare className="w-3.5 h-3.5" /></div>
                        <div>
                          <p className="text-xs font-semibold text-gray-900 leading-tight">{draft.youtubeContent.communityPosts} Posts</p>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">Community engagement</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {draft.eventSections.map((section) => {
                  const enabled = section.events.filter(e => e.enabled);
                  if (!enabled.length) return null;
                  return (
                    <div key={section.id} className="border border-gray-200 rounded-lg p-2.5 bg-white hover:border-gray-300 transition-colors">
                      <h5 className="text-xs font-medium text-gray-900 mb-2">{section.name}</h5>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                        {enabled.map((e) => (
                          <div key={e.id} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500 mt-0.5 shrink-0" />
                            <span className="text-xs text-gray-600 leading-tight">{e.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Meta preview */}
            {activeSection === 'meta' && draft.platforms.meta && (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <div className="flex -space-x-0.5"><Facebook className="w-4 h-4 text-blue-600" /><Instagram className="w-4 h-4 text-pink-600 ml-0.5" /></div>
                  <h3 className="text-sm font-semibold text-gray-900">Meta Content</h3>
                </div>
                <div className="bg-gray-50/80 border border-gray-200 rounded-lg p-3">
                  <h5 className="text-xs font-semibold text-gray-900 mb-2 flex items-center gap-1.5"><Package className="w-3.5 h-3.5 text-gray-500" /> Core Deliverables</h5>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                    <div className="bg-white p-2 rounded-md border border-gray-100 shadow-sm flex items-start gap-2 hover:shadow-md transition-shadow">
                      <div className="p-1 bg-blue-50 text-blue-600 rounded shrink-0"><Package className="w-3.5 h-3.5" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 leading-tight">{draft.metaContent.onDemand ? 'Posts on Demand' : `${draft.metaContent.totalCount} Total Posts`}</p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-snug">{draft.metaContent.onDemand ? 'Flexible posting schedule' : 'Across Facebook & Instagram'}</p>
                      </div>
                    </div>
                    {draft.metaContent.stories > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-pink-50 text-pink-600 rounded-md shrink-0"><Instagram className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.metaContent.stories} Stories</p>
                          {draft.metaContent.storyDescription && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{draft.metaContent.storyDescription}</p>}
                        </div>
                      </div>
                    )}
                    {draft.metaContent.feedPosts > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md shrink-0"><Facebook className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.metaContent.feedPosts} Feed Posts</p>
                          {draft.metaContent.feedDescription && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{draft.metaContent.feedDescription}</p>}
                        </div>
                      </div>
                    )}
                    {draft.metaContent.carousels > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-purple-50 text-purple-600 rounded-md shrink-0"><MessageSquare className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.metaContent.carousels} Carousels</p>
                          {draft.metaContent.carouselDescription && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{draft.metaContent.carouselDescription}</p>}
                        </div>
                      </div>
                    )}
                    {draft.metaContent.reels > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-rose-50 text-rose-600 rounded-md shrink-0"><Video className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.metaContent.reels} Reels</p>
                          <p className="text-xs text-gray-500 mt-1">{draft.metaContent.reelDuration} seconds duration</p>
                          {draft.metaContent.reelDescription && <p className="text-xs text-gray-400 mt-1 italic line-clamp-2">{draft.metaContent.reelDescription}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* X / Twitter preview */}
            {activeSection === 'twitter' && draft.platforms.twitter && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-1"><Twitter className="w-5 h-5 text-gray-900" /><h3 className="font-semibold text-gray-900">X (Twitter)</h3></div>
                <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4">
                  <h5 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2"><Package className="w-4 h-4 text-gray-500" /> Core Deliverables</h5>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                      <div className="p-1.5 bg-gray-50 text-gray-900 rounded-md shrink-0"><Twitter className="w-4 h-4" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.twitterContent.onDemand ? 'Tweets on Demand' : `${draft.twitterContent.totalCount} Total Tweets`}</p>
                        <p className="text-xs text-gray-500 mt-1">{draft.twitterContent.onDemand ? 'Flexible tweet schedule' : 'Regular updates and engagement'}</p>
                      </div>
                    </div>
                    {draft.twitterContent.tweets > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md shrink-0"><MessageSquare className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.twitterContent.tweets} Regular Tweets</p>
                          {draft.twitterContent.tweetDescription && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{draft.twitterContent.tweetDescription}</p>}
                        </div>
                      </div>
                    )}
                    {draft.twitterContent.threads > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md shrink-0"><MessageSquare className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.twitterContent.threads} Threads</p>
                          {draft.twitterContent.threadDescription && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{draft.twitterContent.threadDescription}</p>}
                        </div>
                      </div>
                    )}
                    {draft.twitterContent.spaces > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-purple-50 text-purple-600 rounded-md shrink-0"><Radio className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.twitterContent.spaces} Spaces</p>
                          <p className="text-xs text-gray-500 mt-1">{draft.twitterContent.spaceDuration} mins duration</p>
                          {draft.twitterContent.spaceDescription && <p className="text-xs text-gray-400 mt-1 italic line-clamp-2">{draft.twitterContent.spaceDescription}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* LinkedIn preview */}
            {activeSection === 'linkedin' && draft.platforms.linkedin && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-1"><Linkedin className="w-5 h-5 text-gray-900" /><h3 className="font-semibold text-gray-900">LinkedIn Content</h3></div>
                <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4">
                  <h5 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2"><Package className="w-4 h-4 text-gray-500" /> Core Deliverables</h5>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                      <div className="p-1.5 bg-gray-50 text-gray-900 rounded-md shrink-0"><Linkedin className="w-4 h-4" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.linkedInContent.onDemand ? 'Posts on Demand' : `${draft.linkedInContent.totalCount} Total Posts`}</p>
                        <p className="text-xs text-gray-500 mt-1">{draft.linkedInContent.onDemand ? 'Flexible posting schedule' : 'Regular updates and engagement'}</p>
                      </div>
                    </div>
                    {draft.linkedInContent.articles > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md shrink-0"><MessageSquare className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.linkedInContent.articles} Articles</p>
                          {draft.linkedInContent.articleDescription && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{draft.linkedInContent.articleDescription}</p>}
                        </div>
                      </div>
                    )}
                    {draft.linkedInContent.polls > 0 && (
                      <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-start gap-3 hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-purple-50 text-purple-600 rounded-md shrink-0"><BarChart3 className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{draft.linkedInContent.polls} Polls</p>
                          {draft.linkedInContent.pollDescription && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{draft.linkedInContent.pollDescription}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live update badge */}
        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs font-medium text-gray-900">Live Preview</span>
            </div>
            <span className="text-xs text-gray-600">Updating in real-time</span>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <div className="text-xs text-gray-600 mb-2">Active Platforms:</div>
            <div className="flex flex-wrap gap-1.5">
              {draft.platforms.youtube && <div className="flex items-center gap-1 px-2 py-1 bg-white border border-red-200 rounded text-xs text-red-700"><Youtube className="w-3 h-3" /> YouTube</div>}
              {draft.platforms.meta && <div className="flex items-center gap-1 px-2 py-1 bg-white border border-blue-200 rounded text-xs text-blue-700"><div className="flex -space-x-0.5"><Facebook className="w-3 h-3" /><Instagram className="w-3 h-3" /></div> Meta</div>}
              {draft.platforms.twitter && <div className="flex items-center gap-1 px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-900"><Twitter className="w-3 h-3" /> X</div>}
              {draft.platforms.linkedin && <div className="flex items-center gap-1 px-2 py-1 bg-white border border-blue-300 rounded text-xs text-blue-800"><Linkedin className="w-3 h-3" /> LinkedIn</div>}
              {!draft.platforms.youtube && !draft.platforms.meta && !draft.platforms.twitter && !draft.platforms.linkedin && <span className="text-xs text-gray-500 italic">No platforms selected</span>}
            </div>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

/* ── Timeline Event Sections (from Docs 14-17 exact pattern) ─────────────── */
function EventSectionsEditor({
  sections,
  onUpdate,
  placeholder,
}: {
  sections: EventSection[];
  onUpdate: (sections: EventSection[]) => void;
  placeholder: string;
}) {
  const [newSectionName, setNewSectionName] = useState('');
  const [newEventLabel, setNewEventLabel] = useState<Record<string, string>>({});

  const addSection = () => {
    if (!newSectionName.trim()) return;
    onUpdate([...sections, { id: `section-${Date.now()}`, name: newSectionName, events: [] }]);
    setNewSectionName('');
  };

  const deleteSection = (id: string) => onUpdate(sections.filter(s => s.id !== id));

  const updateSectionName = (id: string, name: string) =>
    onUpdate(sections.map(s => s.id === id ? { ...s, name } : s));

  const addEvent = (sectionId: string) => {
    const label = newEventLabel[sectionId];
    if (!label?.trim()) return;
    onUpdate(sections.map(s =>
      s.id === sectionId
        ? { ...s, events: [...s.events, { id: `event-${Date.now()}`, name: label, enabled: true }] }
        : s
    ));
    setNewEventLabel(prev => ({ ...prev, [sectionId]: '' }));
  };

  const toggleEvent = (sectionId: string, eventId: string) =>
    onUpdate(sections.map(s =>
      s.id === sectionId
        ? { ...s, events: s.events.map(e => e.id === eventId ? { ...e, enabled: !e.enabled } : e) }
        : s
    ));

  const deleteEvent = (sectionId: string, eventId: string) =>
    onUpdate(sections.map(s =>
      s.id === sectionId ? { ...s, events: s.events.filter(e => e.id !== eventId) } : s
    ));

  return (
    <div className="space-y-3">
      {/* Header — matches Doc 17 exactly */}
      <div className="pt-2 pb-1 border-t-2 border-[#4880FF]/20">
        <div className="flex items-center justify-between">
          <h3 className="text-xs text-gray-900 font-semibold">Timeline Event Sections</h3>
          <span className="text-[10px] text-gray-500">Add custom sections for different release types</span>
        </div>
      </div>

      {/* Add section — gradient dashed box from Doc 17 */}
      <div className="p-3 bg-gradient-to-r from-[#4880FF]/5 to-[#4880FF]/10 border-2 border-dashed border-[#4880FF]/30 rounded-lg">
        <div className="flex gap-1.5">
          <input
            type="text"
            value={newSectionName}
            onChange={(e) => setNewSectionName(e.target.value)}
            placeholder={placeholder}
            onKeyDown={(e) => e.key === 'Enter' && addSection()}
            className="flex-1 px-2.5 py-1.5 bg-white border border-[#4880FF]/30 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
          />
          <Button onClick={addSection} size="sm"
            className="bg-[#4880FF] text-white hover:bg-[#3670EF] text-xs h-auto py-1.5 px-3 shadow-sm">
            <FolderPlus className="w-3.5 h-3.5 mr-1" /> Add Section
          </Button>
        </div>
      </div>

      {/* Sections */}
      {sections.map((section) => (
        <div key={section.id} className="p-3 bg-white border border-gray-300 rounded-lg shadow-sm">
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-1 h-4 bg-[#4880FF] rounded-full" />
            <input
              type="text"
              value={section.name}
              onChange={(e) => updateSectionName(section.id, e.target.value)}
              className="flex-1 text-xs text-gray-900 font-medium bg-transparent border-none focus:outline-none focus:bg-gray-50 px-1 py-0.5 rounded"
            />
            <button onClick={() => deleteSection(section.id)}
              className="p-1 hover:bg-red-50 rounded text-gray-400 hover:text-red-600 transition-colors">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add event row */}
          <div className="mb-2 flex gap-1.5">
            <input
              type="text"
              value={newEventLabel[section.id] || ''}
              onChange={(e) => setNewEventLabel(prev => ({ ...prev, [section.id]: e.target.value }))}
              placeholder="Add event to this section"
              onKeyDown={(e) => e.key === 'Enter' && addEvent(section.id)}
              className="flex-1 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-xs focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25"
            />
            <Button onClick={() => addEvent(section.id)} size="sm" variant="outline"
              className="bg-[#4880FF]/10 border border-[#4880FF]/30 text-[#4880FF] hover:bg-[#4880FF]/20 text-xs h-auto py-1.5 px-2.5">
              <Plus className="w-3 h-3 mr-1" /> Add
            </Button>
          </div>

          {/* Events grid — 2 col with Switch + hover delete */}
          {section.events.length > 0 ? (
            <div className="grid grid-cols-2 gap-1.5">
              {section.events.map((event) => (
                <div key={event.id}
                  className="flex items-center justify-between pl-2 pr-1.5 py-2 bg-gray-50 border border-gray-200 rounded-lg group hover:bg-gray-100 transition-colors">
                  <span className="text-gray-900 text-xs truncate">{event.name}</span>
                  <div className="flex items-center gap-0.5 ml-auto shrink-0">
                    <Switch checked={event.enabled}
                      onCheckedChange={() => toggleEvent(section.id, event.id)}
                      className="scale-75" />
                    <button onClick={() => deleteEvent(section.id, event.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-[#4880FF]/10 rounded text-gray-400 hover:text-[#4880FF]">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-3 text-xs text-gray-400 bg-gray-50 rounded border border-dashed border-gray-200">
              No events yet. Add your first event above.
            </div>
          )}
        </div>
      ))}

      {sections.length === 0 && (
        <div className="text-center py-4 text-xs text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <FolderPlus className="w-6 h-6 mx-auto mb-1 text-gray-300" />
          <p>No event sections yet. Create your first section above!</p>
          <p className="text-[10px] mt-0.5">Perfect for OTT launches, theatrical releases, festivals, etc.</p>
        </div>
      )}
    </div>
  );
}

/* ── Main PackageDrawer ───────────────────────────────────────────────────── */
export function PackageDrawer({ open, onOpenChange, package_, onSave, mode }: PackageDrawerProps) {
  const [draftPackage, setDraftPackage] = useState<Omit<PkgType, 'id' | 'createdAt' | 'updatedAt'>>(createDefaultPackage());
  const [activeSection, setActiveSection] = useState<PlatformType>('youtube');

  useEffect(() => {
    if (open) {
      if (package_ && mode === 'edit') {
        const { id, createdAt, updatedAt, ...rest } = package_;
        setDraftPackage(rest);
        const first = (['youtube', 'meta', 'twitter', 'linkedin'] as PlatformType[]).find(p => rest.platforms[p]);
        if (first) setActiveSection(first);
      } else {
        setDraftPackage(createDefaultPackage());
        setActiveSection('youtube');
      }
    }
  }, [package_, mode, open]);

  // Auto-switch when platform toggled off
  useEffect(() => {
    if (!draftPackage.platforms[activeSection]) {
      const first = (['youtube', 'meta', 'twitter', 'linkedin'] as PlatformType[]).find(p => draftPackage.platforms[p]);
      if (first) setActiveSection(first);
    }
  }, [draftPackage.platforms, activeSection]);

  const handleUpdate = (updates: Partial<Omit<PkgType, 'id' | 'createdAt' | 'updatedAt'>>) =>
    setDraftPackage(prev => ({ ...prev, ...updates }));

  const handleSave = () => { onSave(draftPackage); onOpenChange(false); };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-[90vw] md:max-w-[960px] p-0 overflow-hidden [&>button]:hidden">
        <SheetTitle className="sr-only">{mode === 'create' ? 'Create New Package' : 'Edit Package'}</SheetTitle>

        <motion.div
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative h-full bg-white shadow-2xl flex flex-col border-l border-gray-200"
        >
          {/* ── Header (Doc 13 exact) ── */}
          <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white">
            <div className="space-y-0.5">
              <h2 className="text-base font-semibold text-gray-900 tracking-tight">
                {mode === 'create' ? 'Create New Package' : 'Edit Package'}
              </h2>
              <p className="text-xs text-gray-600 leading-relaxed">Configure platforms and preview your package</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => onOpenChange(false)} variant="outline" size="sm"
                className="border-gray-300 text-gray-700 hover:bg-gray-100 bg-white px-3 py-1.5 h-8 font-medium text-sm">
                <X className="w-3.5 h-3.5 mr-1.5" /> Cancel
              </Button>
              <Button onClick={handleSave} size="sm"
                className="bg-[#4880FF] text-white hover:bg-[#3670EF] px-3 py-1.5 h-8 font-medium shadow-sm text-sm">
                <Save className="w-3.5 h-3.5 mr-1.5" />
                {mode === 'create' ? 'Create' : 'Save'}
              </Button>
            </div>
          </div>

          {/* ── Split: left form bg-gray-50, right bg-white ── */}
          <div className="flex-1 flex overflow-hidden">

            {/* LEFT */}
            <div className="w-1/2 border-r border-gray-200 bg-gray-50">
              <ScrollArea className="h-full">
                <div className="p-4 space-y-3">

                  {/* Package Info */}
                  <div className="space-y-2 pb-2 border-b border-gray-200">
                    <h3 className="text-xs text-gray-600 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5" /> Package Information
                    </h3>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Package Name*</label>
                      <input type="text" value={draftPackage.name}
                        onChange={(e) => handleUpdate({ name: e.target.value })}
                        placeholder="e.g. Premium Promotion"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Total Price (₹)*</label>
                        <div className="relative">
                          <IndianRupee className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#4880FF]" />
                          <input type="number" min="1" step="1000" value={draftPackage.price}
                            onChange={(e) => handleUpdate({ price: parseInt(e.target.value) || 1 })}
                            className="w-full pl-7 pr-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Status</label>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleUpdate({ status: 'active' })}
                            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${draftPackage.status === 'active' ? 'bg-green-50 text-green-700 border border-green-200 shadow-sm' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </button>
                          <button type="button" onClick={() => handleUpdate({ status: 'paused' })}
                            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${draftPackage.status === 'paused' ? 'bg-gray-100 text-gray-700 border border-gray-200 shadow-sm' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}>
                            <EyeOff className="w-3.5 h-3.5" /> Paused
                          </button>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Description</label>
                      <textarea value={draftPackage.description}
                        onChange={(e) => handleUpdate({ description: e.target.value })}
                        placeholder="Brief package description..." rows={2}
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/25 resize-none" />
                    </div>
                  </div>

                  {/* Active Platforms */}
                  <div className="space-y-3 pb-3 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs text-gray-900 font-semibold">Active Platforms</h3>
                      <span className="text-xs text-gray-500">(Select platforms to include)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${draftPackage.platforms.youtube ? 'border-[#4880FF] bg-[#4880FF]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="checkbox" checked={draftPackage.platforms.youtube}
                          onChange={(e) => handleUpdate({ platforms: { ...draftPackage.platforms, youtube: e.target.checked } })}
                          className="w-4 h-4 text-[#4880FF] border-gray-300 rounded focus:ring-[#4880FF] focus:ring-2" />
                        <div className="flex items-center gap-2 flex-1"><Youtube className="w-4 h-4 text-gray-700" /><span className="text-sm text-gray-900 font-medium">YouTube</span></div>
                      </label>
                      <label className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${draftPackage.platforms.meta ? 'border-[#4880FF] bg-[#4880FF]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="checkbox" checked={draftPackage.platforms.meta}
                          onChange={(e) => handleUpdate({ platforms: { ...draftPackage.platforms, meta: e.target.checked } })}
                          className="w-4 h-4 text-[#4880FF] border-gray-300 rounded focus:ring-[#4880FF] focus:ring-2" />
                        <div className="flex items-center gap-2 flex-1">
                          <div className="flex gap-0.5"><Facebook className="w-4 h-4 text-gray-700" /><Instagram className="w-4 h-4 text-gray-700" /><AtSign className="w-4 h-4 text-gray-700" /></div>
                          <span className="text-sm text-gray-900 font-medium">Meta</span>
                        </div>
                      </label>
                      <label className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${draftPackage.platforms.twitter ? 'border-[#4880FF] bg-[#4880FF]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="checkbox" checked={draftPackage.platforms.twitter}
                          onChange={(e) => handleUpdate({ platforms: { ...draftPackage.platforms, twitter: e.target.checked } })}
                          className="w-4 h-4 text-[#4880FF] border-gray-300 rounded focus:ring-[#4880FF] focus:ring-2" />
                        <div className="flex items-center gap-2 flex-1"><Twitter className="w-4 h-4 text-gray-700" /><span className="text-sm text-gray-900 font-medium">X (Twitter)</span></div>
                      </label>
                      <label className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${draftPackage.platforms.linkedin ? 'border-[#4880FF] bg-[#4880FF]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="checkbox" checked={draftPackage.platforms.linkedin}
                          onChange={(e) => handleUpdate({ platforms: { ...draftPackage.platforms, linkedin: e.target.checked } })}
                          className="w-4 h-4 text-[#4880FF] border-gray-300 rounded focus:ring-[#4880FF] focus:ring-2" />
                        <div className="flex items-center gap-2 flex-1"><Linkedin className="w-4 h-4 text-gray-700" /><span className="text-sm text-gray-900 font-medium">LinkedIn</span></div>
                      </label>
                    </div>
                  </div>

                  {/* Content Repurposing */}
                  <div className="space-y-3 pb-3 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs text-gray-900 font-semibold">Content Repurposing</h3>
                      <span className="text-xs text-gray-500">(Automated Workflows)</span>
                    </div>
                    <label className="flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all border-gray-200 hover:border-gray-300">
                      <input type="checkbox" className="mt-0.5 w-4 h-4 text-[#4880FF] border-gray-300 rounded focus:ring-[#4880FF] focus:ring-2 shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-gray-900 font-medium flex items-center gap-2"><Scissors className="w-3.5 h-3.5" /> YouTube Clips → Socials</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded uppercase tracking-wide">Popular</span>
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed mb-2">Extract 60-150s vertical clips from YouTube interviews/podcasts and repost to Meta (Reels) & X.</p>
                        <div className="flex items-center gap-2 text-xs text-gray-400 bg-white/50 p-1.5 rounded border border-gray-100 w-fit">
                          <div className="flex items-center gap-1"><Youtube className="w-3 h-3 text-red-600" /><span>Source</span></div>
                          <ArrowRight className="w-3 h-3" />
                          <div className="flex items-center gap-1">
                            <div className="flex -space-x-1">
                              <div className="w-4 h-4 rounded-full bg-gray-100 flex items-center justify-center border border-white"><Instagram className="w-2.5 h-2.5 text-pink-600" /></div>
                              <div className="w-4 h-4 rounded-full bg-gray-100 flex items-center justify-center border border-white"><Facebook className="w-2.5 h-2.5 text-blue-600" /></div>
                            </div>
                            <span>Repost targets</span>
                          </div>
                        </div>
                      </div>
                    </label>
                  </div>

                  {/* Configure Platform Content tabs */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs text-gray-600 font-semibold">Configure Platform Content</h3>
                      <div className="group relative">
                        <Info className="w-3.5 h-3.5 text-gray-400 cursor-help" />
                        <div className="absolute left-0 top-5 w-64 bg-gray-900 text-white text-xs rounded-lg p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 shadow-lg">
                          Only enabled platforms will appear here. Disabled platforms won&apo;t be included in your package.
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 pb-3 border-b border-gray-200 flex-wrap">
                      {draftPackage.platforms.youtube && (
                        <button onClick={() => setActiveSection('youtube')} title="Configure YouTube content"
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${activeSection === 'youtube' ? 'bg-[#4880FF]/10 border border-[#4880FF] text-[#4880FF] shadow-sm' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                          <Youtube className="w-4 h-4" /> YouTube
                        </button>
                      )}
                      {draftPackage.platforms.meta && (
                        <button onClick={() => setActiveSection('meta')} title="Configure Meta content"
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${activeSection === 'meta' ? 'bg-[#4880FF]/10 border border-[#4880FF] text-[#4880FF] shadow-sm' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                          <div className="flex gap-1"><Facebook className="w-4 h-4" /><Instagram className="w-4 h-4" /><AtSign className="w-4 h-4" /></div> Meta
                        </button>
                      )}
                      {draftPackage.platforms.twitter && (
                        <button onClick={() => setActiveSection('twitter')} title="Configure X/Twitter content"
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${activeSection === 'twitter' ? 'bg-[#4880FF]/10 border border-[#4880FF] text-[#4880FF] shadow-sm' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                          <Twitter className="w-4 h-4" /> X
                        </button>
                      )}
                      {draftPackage.platforms.linkedin && (
                        <button onClick={() => setActiveSection('linkedin')} title="Configure LinkedIn content"
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${activeSection === 'linkedin' ? 'bg-[#4880FF]/10 border border-[#4880FF] text-[#4880FF] shadow-sm' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                          <Linkedin className="w-4 h-4" /> LinkedIn
                        </button>
                      )}
                      {!draftPackage.platforms.youtube && !draftPackage.platforms.meta && !draftPackage.platforms.twitter && !draftPackage.platforms.linkedin && (
                        <div className="text-center py-4 text-sm text-gray-500 w-full">
                          Please enable at least one platform above to configure content
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Platform Editors — use the actual editor components */}
                  <div className="pb-3">
                    {activeSection === 'youtube' && draftPackage.platforms.youtube && (
                      <YouTubeEditor
                        config={draftPackage.youtubeContent}
                        onUpdate={(youtubeContent) => handleUpdate({ youtubeContent })}
                      />
                    )}
                    {activeSection === 'meta' && draftPackage.platforms.meta && (
                      <MetaEditor
                        config={draftPackage.metaContent}
                        onUpdate={(metaContent) => handleUpdate({ metaContent })}
                      />
                    )}
                    {activeSection === 'twitter' && draftPackage.platforms.twitter && (
                      <XEditor
                        config={draftPackage.twitterContent}
                        onUpdate={(twitterContent) => handleUpdate({ twitterContent })}
                      />
                    )}
                    {activeSection === 'linkedin' && draftPackage.platforms.linkedin && (
                      <LinkedInEditor
                        config={draftPackage.linkedInContent}
                        onUpdate={(linkedInContent) => handleUpdate({ linkedInContent })}
                      />
                    )}
                  </div>

                  {/* Timeline Event Sections — shared across all platforms */}
                  <EventSectionsEditor
                    sections={draftPackage.eventSections}
                    onUpdate={(eventSections) => handleUpdate({ eventSections })}
                    placeholder="e.g., OTT Launch Events, Festival Circuit Events..."
                  />

                </div>
              </ScrollArea>
            </div>

            {/* RIGHT — Live Preview */}
            <div className="w-1/2 bg-white">
              <LivePreviewPanel
                draft={draftPackage}
                activeSection={activeSection}
                setActiveSection={setActiveSection}
              />
            </div>
          </div>
        </motion.div>
      </SheetContent>
    </Sheet>
  );
}
