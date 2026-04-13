// components/social-media/SocialMediaDetailsDrawer.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, MapPin, ShoppingCart, Phone, Mail, Loader2, CheckCircle } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { SocialMediaInfluencer } from './SocialMediaCard';
import { FaYoutube, FaInstagram, FaFacebook, FaTwitter, FaLinkedin } from 'react-icons/fa';
import {
  getAgencyPackages, getSMAdDetail, addSMToCart,
  SMAdPackageListItem, SMAdDetail, SMPlatformData,
} from '@/lib/api/socialMediaListing';
import toast from 'react-hot-toast';

interface SocialMediaDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  influencer: SocialMediaInfluencer | null;
  movieId: string;
}

type DrawerTab = 'ads' | 'profile' | 'reviews' | 'contact';
type PlatformTab = 'youtube' | 'meta' | 'x' | 'linkedin';

const mockReviews = [
  { id: '1', name: 'Sarah Jenkins', role: 'Marketing Director, Studio X', avatar: 'SJ', rating: 5, date: '2 weeks ago', review: 'Absolute pleasure to work with. The content was delivered on time and exceeded our expectations.' },
  { id: '2', name: 'Rajesh Kumar', role: 'Producer, Indie Films', avatar: 'RK', rating: 4, date: '1 month ago', review: 'Professional approach and good communication. The reach was good, overall a solid campaign.' },
];

export function SocialMediaDetailsDrawer({ open, onClose, influencer, movieId }: SocialMediaDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('ads');
  const [activePlatform, setActivePlatform] = useState<PlatformTab>('youtube');

  // Package state
  const [packages, setPackages] = useState<SMAdPackageListItem[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [selectedAdDetail, setSelectedAdDetail] = useState<SMAdDetail | null>(null);
  const [adSubTotal, setAdSubTotal] = useState(0);
  const [adTax, setAdTax] = useState(0);
  const [adTotal, setAdTotal] = useState(0);

  const [loadingPackages, setLoadingPackages] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const agencyId = (influencer as any)?._agencyId || influencer?.id;

  // Load packages when drawer opens
  useEffect(() => {
    if (!open || !agencyId) return;
    setActiveTab('ads');
    setSelectedPackageId(null);
    setSelectedAdDetail(null);
    setAddedToCart(false);

    // Use pre-fetched packages if available
    const preloaded: SMAdPackageListItem[] = (influencer as any)?._packages || [];
    if (preloaded.length > 0) {
      setPackages(preloaded);
      setSelectedPackageId(preloaded[0].id);
    } else {
      // Fetch from API
      setLoadingPackages(true);
      getAgencyPackages(agencyId)
        .then(({ packages: pkgs }) => {
          setPackages(pkgs);
          if (pkgs.length > 0) setSelectedPackageId(pkgs[0].id);
        })
        .catch((e) => { console.error(e); toast.error("Failed to load packages"); })
        .finally(() => setLoadingPackages(false));
    }
  }, [open, agencyId]);

  // Load full ad detail when package is selected
  useEffect(() => {
    if (!selectedPackageId) return;
    setLoadingDetail(true);
    setSelectedAdDetail(null);
    getSMAdDetail(selectedPackageId)
      .then(({ ad, sub_total, tax, total }) => {
        setSelectedAdDetail(ad);
        setAdSubTotal(sub_total);
        setAdTax(tax);
        setAdTotal(total);
      })
      .catch((e) => { console.error(e); toast.error("Failed to load package details"); })
      .finally(() => setLoadingDetail(false));
  }, [selectedPackageId]);

  const handleAddToCart = async () => {
    if (!selectedPackageId) { toast.error("Select a package first"); return; }
    try {
      setAddingToCart(true);
      await addSMToCart(selectedPackageId);
      setAddedToCart(true);
      toast.success("Package added to cart!");
    } catch (e: any) {
      toast.error(e.message || "Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  if (!influencer) return null;

  const renderStars = (rating: number) => (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <span key={i} className={cn("text-base", i < rating ? "text-yellow-500" : "text-gray-300")}>★</span>
      ))}
    </div>
  );

  // Platform sections from ad detail
  const platformEntries = selectedAdDetail
    ? Object.entries(selectedAdDetail.platforms)
    : [];

  // Render deliverables for a platform
  const renderPlatformDeliverables = (pd: SMPlatformData) => (
    <div className="space-y-4">
      {pd.total_posts.length > 0 && (
        <div className="flex items-start gap-3">
          <span className="text-2xl">📦</span>
          <div>
            <div className="font-semibold text-gray-900">
              {pd.total_posts[0].per_demand ? "On-demand posts" : `${pd.total_posts[0].number_of_posts} Posts`}
            </div>
            <div className="text-sm text-gray-500">{pd.total_posts[0].per_demand ? "Flexible count" : "Dedicated content"}</div>
          </div>
        </div>
      )}
      {pd.exclusive_interview && (
        <div className="flex items-start gap-3">
          <span className="text-2xl">💬</span>
          <div>
            <div className="font-semibold text-gray-900">{pd.exclusive_interview.number_of_interview} Exclusive Interviews</div>
            <div className="text-sm text-gray-500">{pd.exclusive_interview.min_duration}–{pd.exclusive_interview.max_duration} min • {pd.exclusive_interview.min_cast}–{pd.exclusive_interview.max_cast} cast</div>
            <div className="text-xs text-gray-400 mt-1 italic">{pd.exclusive_interview.description}</div>
          </div>
        </div>
      )}
      {pd.community_post && (
        <div className="flex items-start gap-3">
          <span className="text-2xl">📄</span>
          <div>
            <div className="font-semibold text-gray-900">{pd.community_post.number_of_posts} Community Posts</div>
            <div className="text-xs text-gray-400 italic">{pd.community_post.description}</div>
          </div>
        </div>
      )}
      {pd.l_band && (
        <div className="flex items-start gap-3">
          <span className="text-2xl">📻</span>
          <div>
            <div className="font-semibold text-gray-900">{pd.l_band.number_of_posts} L-Bands</div>
            <div className="text-xs text-gray-400 italic">{pd.l_band.description}</div>
          </div>
        </div>
      )}
      {Object.entries(pd.meta_feeds).map(([feedType, feeds]) =>
        feeds.length > 0 ? (
          <div key={feedType} className="flex items-start gap-3">
            <span className="text-2xl">
              {feedType === "story" ? "📖" : feedType === "reels" ? "🎬" : feedType === "feed" ? "🖼️" : feedType === "thread" ? "🧵" : "📌"}
            </span>
            <div>
              <div className="font-semibold text-gray-900 capitalize">{feeds[0].number_of_story} {feedType.replace("_", " ")}</div>
              {feeds[0].duration && <div className="text-sm text-gray-500">{feeds[0].duration}s duration</div>}
              <div className="text-xs text-gray-400 italic">{feeds[0].description}</div>
            </div>
          </div>
        ) : null
      )}
      {/* Release events */}
      {Object.entries(pd.release_events).map(([eventType, events]) =>
        events.length > 0 ? (
          <div key={eventType}>
            <p className="text-xs font-bold text-gray-500 uppercase mb-2">{eventType}</p>
            <div className="space-y-1.5">
              {events.filter((e) => e.is_active).map((e) => (
                <div key={e.id} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">{e.name}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null
      )}
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-black/50 z-50" />

          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 w-full sm:w-[95%] lg:w-[1100px] bg-white shadow-2xl z-50 flex flex-col">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Influencer Profile</h2>
                <p className="text-sm text-gray-500 mt-0.5">View detailed information about the influencer</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-[1fr_420px]">

                {/* LEFT */}
                <div className="p-6 border-r border-gray-200">
                  {/* Profile Header */}
                  <div className="flex items-start gap-4 mb-8">
                    <div className="relative flex-shrink-0">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-200">
                        <Image src={influencer.image} alt={influencer.name} width={80} height={80} className="object-cover" />
                      </div>
                      {influencer.verified && (
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white">
                          <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{influencer.name}</h3>
                      <p className="text-sm text-gray-600 mb-4">{influencer.description}</p>
                      <div className="flex items-center gap-6 text-sm text-gray-600 flex-wrap">
                        <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 flex-shrink-0" /><span>Response: {influencer.response_time}</span></div>
                        <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4 flex-shrink-0" /><span>{influencer.city}{influencer.state ? `, ${influencer.state}` : ""}</span></div>
                      </div>
                    </div>
                  </div>

                  {/* Meta info */}
                  <div className="space-y-4 mb-8 pb-8 border-b border-gray-200">
                    {influencer.focus_area && (
                      <div className="flex items-start gap-12">
                        <div className="text-sm font-medium text-gray-500 min-w-[160px]">Role Niche</div>
                        <div className="text-sm text-gray-900">{influencer.focus_area}</div>
                      </div>
                    )}
                    {influencer.focus_details && (
                      <div className="flex items-start gap-12">
                        <div className="text-sm font-medium text-gray-500 min-w-[160px]">Industry</div>
                        <div className="text-sm text-gray-900">{influencer.focus_details}</div>
                      </div>
                    )}
                    <div className="flex items-start gap-12">
                      <div className="text-sm font-medium text-gray-500 min-w-[160px]">Languages</div>
                      <div className="text-sm text-gray-900">{influencer.languages.join(" + ")}</div>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex items-center gap-8 border-b border-gray-200 mb-6">
                    {(["ads", "profile", "reviews", "contact"] as DrawerTab[]).map((tab) => (
                      <button key={tab} onClick={() => setActiveTab(tab)}
                        className={cn("pb-3 text-sm font-medium capitalize relative", activeTab === tab ? "text-blue-600" : "text-gray-600")}>
                        {tab === "ads" ? "Ads Specification" : tab === "profile" ? "Profile & Insights" : tab}
                        {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
                      </button>
                    ))}
                  </div>

                  {/* ── ADS TAB ── */}
                  {activeTab === "ads" && (
                    <div className="border border-gray-200 rounded-xl p-6">
                      {/* Platform sub-tabs */}
                      {platformEntries.length > 0 && (
                        <div className="flex items-center gap-0 mb-6 border-b border-gray-200 -mx-6 px-6 overflow-x-auto">
                          {platformEntries.map(([pid, pd]) => (
                            <button key={pid} onClick={() => {}}
                              className="flex items-center gap-2 px-4 py-3 text-sm font-medium relative text-blue-600 whitespace-nowrap">
                              {pd.platform_code === "youtube" && <FaYoutube className="w-4 h-4" />}
                              {pd.platform_code === "meta" && <><FaFacebook className="w-3.5 h-3.5" /><FaInstagram className="w-3.5 h-3.5 ml-0.5" /></>}
                              {(pd.platform_code === "x" || pd.platform_code === "twitter") && <FaTwitter className="w-4 h-4" />}
                              <span className="capitalize">{pd.platform_name}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {loadingDetail ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                      ) : selectedAdDetail ? (
                        <>
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-xl font-bold text-gray-900">{selectedAdDetail.name}</h4>
                            <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold uppercase rounded whitespace-nowrap">Active Plan</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-6">{selectedAdDetail.description}</p>

                          {/* Deliverables per platform */}
                          {platformEntries.map(([pid, pd]) => (
                            <div key={pid} className="mb-6">
                              <div className="flex items-center gap-2 mb-4">
                                {pd.platform_code === "youtube" && <FaYoutube className="w-5 h-5 text-red-600" />}
                                {pd.platform_code === "meta" && <FaInstagram className="w-5 h-5 text-pink-600" />}
                                <h5 className="font-bold text-base text-gray-900">{pd.platform_name} Deliverables</h5>
                                <span className="text-xs text-gray-500">{pd.total_views ? `${pd.total_views} total views` : ""}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-4">{renderPlatformDeliverables(pd)}</div>
                            </div>
                          ))}
                        </>
                      ) : (
                        <div className="text-center py-8 text-gray-400">Select a package to see details</div>
                      )}
                    </div>
                  )}

                  {/* ── PROFILE TAB ── */}
                  {activeTab === "profile" && (
                    <div className="border border-gray-200 rounded-xl p-6">
                      <h4 className="font-bold text-lg text-gray-900 mb-4">Platform Performance</h4>
                      <div className="grid grid-cols-2 gap-4">
                        {influencer.followers.youtube && (
                          <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
                            <FaYoutube className="w-5 h-5 text-red-600" />
                            <div><div className="font-bold">{influencer.followers.youtube}</div><div className="text-xs text-gray-500">YouTube</div></div>
                          </div>
                        )}
                        {influencer.followers.meta && (
                          <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
                            <FaInstagram className="w-5 h-5 text-pink-600" />
                            <div><div className="font-bold">{influencer.followers.meta}</div><div className="text-xs text-gray-500">Instagram/Meta</div></div>
                          </div>
                        )}
                        {influencer.followers.twitter && (
                          <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
                            <FaTwitter className="w-5 h-5 text-blue-500" />
                            <div><div className="font-bold">{influencer.followers.twitter}</div><div className="text-xs text-gray-500">X (Twitter)</div></div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── REVIEWS TAB ── */}
                  {activeTab === "reviews" && (
                    <div className="border border-gray-200 rounded-xl p-6">
                      <div className="flex items-start gap-4 mb-6">
                        <div><div className="text-5xl font-bold text-gray-900">4.9</div><div className="text-sm text-gray-500">/ 5.0</div></div>
                        <div>{renderStars(5)}<p className="text-sm text-gray-600 mt-1">Based on verified reviews</p></div>
                      </div>
                      <div className="space-y-6">
                        {mockReviews.map((r) => (
                          <div key={r.id} className="border-b border-gray-200 pb-6 last:border-0">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-semibold text-sm">{r.avatar}</div>
                              <div className="flex-1">
                                <div className="flex justify-between mb-1">
                                  <div><h5 className="font-semibold">{r.name}</h5><p className="text-xs text-gray-500">{r.role}</p></div>
                                  <span className="text-xs text-gray-500">{r.date}</span>
                                </div>
                                {renderStars(r.rating)}
                                <p className="text-sm text-gray-700 mt-2">{r.review}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── CONTACT TAB ── */}
                  {activeTab === "contact" && (
                    <div className="border border-gray-200 rounded-xl p-6 space-y-4">
                      <h4 className="font-bold text-lg text-gray-900">Contact {influencer.name}</h4>
                      <p className="text-sm text-gray-600">Send a direct message to discuss collaboration</p>
                      {["Your Name", "Email Address", "Subject"].map((label) => (
                        <div key={label}>
                          <label className="block text-sm font-semibold text-gray-900 mb-1">{label}</label>
                          <input type="text" placeholder={label}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" />
                        </div>
                      ))}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-1">Message</label>
                        <textarea rows={5} placeholder="Hi, I'd like to discuss a collaboration..."
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 resize-none" />
                      </div>
                      <button className="w-full py-3 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800">Send Message</button>
                    </div>
                  )}
                </div>

                {/* RIGHT — Package Rate Cards */}
                <div className="p-6 bg-gray-50">
                  <div className="sticky top-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-5">Packages</h4>

                    {loadingPackages ? (
                      <div className="flex items-center justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>
                    ) : packages.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 text-sm">No packages available</div>
                    ) : (
                      <>
                        <div className="space-y-3 mb-6">
                          {packages.map((pkg) => (
                            <button key={pkg.id} onClick={() => { setSelectedPackageId(pkg.id); setAddedToCart(false); }}
                              className={cn("w-full p-4 rounded-xl text-left transition-all border-2",
                                selectedPackageId === pkg.id ? "border-gray-900 bg-gray-100" : "border-gray-200 bg-white hover:border-gray-300")}>
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                  <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                                    selectedPackageId === pkg.id ? "border-gray-900" : "border-gray-300")}>
                                    {selectedPackageId === pkg.id && <div className="w-3 h-3 rounded-full bg-gray-900" />}
                                  </div>
                                  <span className="text-sm font-bold text-gray-900">{pkg.name}</span>
                                </div>
                                <span className="text-base font-bold text-gray-900 whitespace-nowrap">
                                  ₹{Math.round(parseFloat(pkg.total_price)).toLocaleString("en-IN")}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 ml-8 line-clamp-2">{pkg.description}</p>
                            </button>
                          ))}
                        </div>

                        {/* Price breakdown */}
                        {selectedAdDetail && (
                          <div className="p-4 bg-white rounded-xl border border-gray-200 mb-4">
                            <h5 className="text-sm font-bold text-gray-900 uppercase mb-4">Price Breakdown</h5>
                            <div className="space-y-3 text-sm">
                              <div className="flex justify-between gap-4">
                                <span className="text-gray-600">Package</span>
                                <span className="font-medium text-right">{selectedAdDetail.name}</span>
                              </div>
                              <div className="flex justify-between gap-4">
                                <span className="text-gray-600">Sub Total</span>
                                <span className="font-medium whitespace-nowrap">₹{adSubTotal.toLocaleString("en-IN")}</span>
                              </div>
                              <div className="flex justify-between gap-4">
                                <span className="text-gray-600">Tax ({adTax}%)</span>
                                <span className="font-medium whitespace-nowrap">₹{Math.round(adSubTotal * adTax / 100).toLocaleString("en-IN")}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Total */}
                        <div className="p-5 bg-white rounded-xl border-2 border-gray-900 mb-6">
                          <div className="flex justify-between items-center mb-2 gap-4">
                            <span className="text-sm text-gray-600">Total Campaign Cost</span>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span className="text-xs text-green-600 font-semibold whitespace-nowrap">All Inclusive</span>
                            </div>
                          </div>
                          {loadingDetail
                            ? <div className="h-10 flex items-center"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
                            : <div className="text-4xl font-bold text-gray-900">
                                ₹{adTotal > 0 ? adTotal.toLocaleString("en-IN") : Math.round(parseFloat(packages.find(p => p.id === selectedPackageId)?.total_price || "0")).toLocaleString("en-IN")}
                              </div>
                          }
                          <div className="flex justify-between text-xs text-gray-600 mt-2">
                            <span>Includes {adTax}% GST</span>
                            <span>Platform Inclusive</span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <button className="py-3 border border-blue-600 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-50 flex items-center justify-center gap-2">
                              Add to Campaign
                            </button>
                            <button className="py-3 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
                              Custom Quote
                            </button>
                          </div>
                          <button onClick={handleAddToCart} disabled={addingToCart || addedToCart}
                            className={cn("w-full py-3.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors",
                              addedToCart
                                ? "bg-green-600 text-white cursor-default"
                                : "bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-60")}>
                            {addingToCart
                              ? <><Loader2 className="w-5 h-5 animate-spin" /> Adding…</>
                              : addedToCart
                              ? <><CheckCircle className="w-5 h-5" /> Added to Cart</>
                              : <><ShoppingCart className="w-5 h-5" /> Add to Cart</>}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
