// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/components/SocialMediaPreview.tsx
// ─────────────────────────────────────────────

import { Play, Heart, MessageCircle, Share2, Bookmark, MoreVertical } from 'lucide-react';

interface SocialMediaPreviewProps {
  platform: 'Meta' | 'YouTube';
  format: 'feed' | 'story' | 'reel' | 'instream' | 'shorts';
  movieTitle?: string;
}

export function SocialMediaPreview({ platform, format, movieTitle = 'Your Movie Title' }: SocialMediaPreviewProps) {
  if (platform === 'Meta') {
    if (format === 'feed') {
      return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="flex items-center gap-3 p-3 border-b">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center text-white">M</div>
            <div className="flex-1">
              <p className="text-sm">{movieTitle}</p>
              <p className="text-xs text-gray-500">Sponsored</p>
            </div>
            <MoreVertical className="w-5 h-5 text-gray-400" />
          </div>
          <div className="aspect-square bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100 flex items-center justify-center">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 mx-auto rounded-xl bg-white/50 backdrop-blur flex items-center justify-center">
                <Play className="w-8 h-8 text-purple-600" />
              </div>
              <p className="text-sm text-gray-700">Movie Trailer / Poster</p>
            </div>
          </div>
          <div className="p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Heart className="w-6 h-6" /><MessageCircle className="w-6 h-6" /><Share2 className="w-6 h-6" />
              </div>
              <Bookmark className="w-6 h-6" />
            </div>
            <p className="text-sm"><span className="font-semibold">2,543 likes</span></p>
            <p className="text-sm">
              <span className="font-semibold">{movieTitle.toLowerCase().replace(/\s/g, '')}</span>{' '}
              Now showing in theaters! Book your tickets today 🎬 #NowShowing #MovieNight
            </p>
            <p className="text-xs text-gray-500">View all 134 comments</p>
            <button className="text-sm text-blue-600">Learn More →</button>
          </div>
        </div>
      );
    }

    if (format === 'story') {
      return (
        <div className="aspect-[9/16] max-h-[400px] bg-gradient-to-b from-purple-600 via-pink-600 to-orange-600 rounded-3xl p-3 flex flex-col justify-between text-white relative overflow-hidden shadow-xl">
          <div className="space-y-3">
            <div className="flex gap-1">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full">
                  <div className={`h-full bg-white rounded-full ${i === 1 ? 'w-full' : 'w-0'}`} />
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur border-2 border-white" />
              <span className="text-sm">{movieTitle}</span>
              <span className="ml-auto text-xs bg-white/20 backdrop-blur px-2 py-1 rounded-full">Sponsored</span>
            </div>
          </div>
          <div className="text-center space-y-4">
            <div className="w-24 h-24 mx-auto rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center">
              <Play className="w-12 h-12" />
            </div>
            <div className="space-y-1">
              <p className="text-lg">Experience Cinema</p>
              <p className="text-sm text-white/80">Full-screen immersive ad</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-3 text-center">
              <p className="text-sm mb-1">Book Tickets Now</p>
              <p className="text-xs text-white/70">Swipe up to continue</p>
            </div>
            <div className="flex justify-center"><div className="w-8 h-1 bg-white/40 rounded-full" /></div>
          </div>
        </div>
      );
    }

    if (format === 'reel') {
      return (
        <div className="aspect-[9/16] max-h-[400px] bg-black rounded-3xl relative overflow-hidden shadow-xl">
          <div className="absolute inset-0 bg-gradient-to-b from-purple-900/50 via-transparent to-black" />
          <div className="relative h-full flex flex-col justify-between p-4 text-white">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 border-2 border-white" />
              <span className="text-sm font-medium">{movieTitle.toLowerCase().replace(/\s/g, '')}</span>
              <button className="ml-auto text-xs bg-white/20 backdrop-blur px-3 py-1 rounded-full">Follow</button>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur border-2 border-white/40 flex items-center justify-center">
                <Play className="w-10 h-10" fill="white" />
              </div>
            </div>
            <div className="absolute right-4 bottom-24 flex flex-col gap-4 items-center">
              {[{ Icon: Heart, count: '2.5K' }, { Icon: MessageCircle, count: '450' }, { Icon: Share2, count: '320' }, { Icon: Bookmark, count: '280' }].map(({ Icon, count }) => (
                <div key={count} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur flex items-center justify-center mb-1"><Icon className="w-6 h-6" /></div>
                  <span className="text-xs">{count}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2 pr-16">
              <div className="flex items-center gap-2">
                <span className="text-xs bg-white/20 backdrop-blur px-2 py-0.5 rounded">Ad</span>
                <span className="text-xs text-white/70">Sponsored</span>
              </div>
              <p className="text-sm">🎬 {movieTitle} | Now showing in theaters near you! Book your tickets today 🎟️</p>
              <p className="text-xs text-white/70">#NowShowing #Movies #Cinema</p>
              <button className="text-sm bg-white text-black px-4 py-1.5 rounded-lg">Book Now</button>
            </div>
          </div>
        </div>
      );
    }
  }

  if (platform === 'YouTube') {
    if (format === 'instream') {
      return (
        <div className="bg-black rounded-xl overflow-hidden shadow-xl">
          <div className="aspect-video bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center relative">
            <div className="text-center text-white space-y-3">
              <div className="w-20 h-20 mx-auto rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                <Play className="w-10 h-10" fill="white" />
              </div>
              <div>
                <p className="text-sm mb-1">Your 15-30 second ad</p>
                <p className="text-xs text-white/70">Skippable after 5 seconds</p>
              </div>
            </div>
            <div className="absolute top-3 right-3 bg-black/70 backdrop-blur px-3 py-1.5 rounded text-xs text-white flex items-center gap-2">
              Ad • Skip in 5s <span className="text-white/70">→</span>
            </div>
            <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur px-3 py-1.5 rounded text-xs text-white">Why this ad?</div>
          </div>
          <div className="bg-gray-900 p-3 space-y-2">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white flex-shrink-0">M</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{movieTitle} - Official Trailer</p>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span>Ad</span><span>•</span><span>850K views</span><span>•</span><span>2 days ago</span>
                </div>
              </div>
              <MoreVertical className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </div>
            <p className="text-xs text-gray-400">Experience the thrill. Book your tickets now at theaters nationwide.</p>
          </div>
        </div>
      );
    }

    if (format === 'shorts') {
      return (
        <div className="aspect-[9/16] max-h-[400px] bg-black rounded-3xl relative overflow-hidden shadow-xl">
          <div className="absolute inset-0 bg-gradient-to-b from-red-900/30 via-transparent to-black" />
          <div className="relative h-full flex flex-col justify-between p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">M</div>
                <div>
                  <p className="text-sm">@{movieTitle.toLowerCase().replace(/\s/g, '')}</p>
                  <p className="text-xs text-white/70">Sponsored</p>
                </div>
              </div>
              <MoreVertical className="w-5 h-5" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-24 h-24 mx-auto rounded-full bg-white/10 backdrop-blur border-2 border-white/20 flex items-center justify-center">
                  <Play className="w-12 h-12" fill="white" />
                </div>
                <div>
                  <p className="text-sm">YouTube Shorts Ad</p>
                  <p className="text-xs text-white/70">60s max vertical video</p>
                </div>
              </div>
            </div>
            <div className="absolute right-3 bottom-28 flex flex-col gap-5 items-center">
              {[{ Icon: Heart, count: '5.2K' }, { Icon: MessageCircle, count: '842' }, { Icon: Share2, count: '1.2K' }].map(({ Icon, count }) => (
                <div key={count} className="text-center">
                  <div className="w-11 h-11 rounded-full bg-white/10 backdrop-blur flex items-center justify-center mb-1"><Icon className="w-5 h-5" /></div>
                  <span className="text-xs">{count}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2 pr-14">
              <span className="px-2 py-0.5 bg-white/20 backdrop-blur rounded text-xs">Ad</span>
              <p className="text-sm line-clamp-2">🎬 {movieTitle} | Now in Theaters! Get your tickets today! 🎟️</p>
              <button className="text-sm bg-red-600 hover:bg-red-700 px-4 py-1.5 rounded-full transition-colors">Book Tickets</button>
            </div>
          </div>
        </div>
      );
    }
  }

  return null;
}
