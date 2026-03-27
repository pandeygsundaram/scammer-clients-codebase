// app/(producer)/budget/social-media/SocialMediaPageClient.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { SocialMediaCard, type SocialMediaInfluencer } from '@/components/social-media/SocialMediaCard';
import { SocialMediaDetailsDrawer } from '@/components/social-media/SocialMediaDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import { AlertCircle, Grid3x3, List, X, ChevronDown, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAuthToken } from '@/lib/api/config';
import { getSMPlatforms, SMPlatform, SMAgency, SMAdPackageListItem } from '@/lib/api/socialMediaListing';

const BASE = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "";

interface SocialMediaPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

type ViewMode = 'grid' | 'list';

// Raw agency listing item from the API browse endpoint
interface AgencyListItem {
  agency: SMAgency;
  packages: SMAdPackageListItem[];
}

// Map API agency data → SocialMediaInfluencer card shape
function mapAgencyToInfluencer(agency: SMAgency, packages: SMAdPackageListItem[]): SocialMediaInfluencer {
  const followers: SocialMediaInfluencer["followers"] = {};
  agency.platforms?.forEach((p) => {
    const code = p.socialmedia?.code?.toLowerCase();
    const viewsStr = String(p.extra_fields?.Followers || p.total_views || "0");
    if (code === "youtube") followers.youtube = viewsStr;
    else if (code === "meta" || code === "instagram") followers.meta = viewsStr;
    else if (code === "x" || code === "twitter") followers.twitter = viewsStr;
    else if (code === "tiktok") followers.tiktok = viewsStr;
  });

  const minPrice = agency.min_amount
    ? `₹${Math.round(agency.min_amount / 1000)}k`
    : packages.length
    ? `₹${Math.round(parseFloat(packages[0].total_price) / 1000)}k`
    : "Custom";

  const cities = agency.coverage_city?.map((c) => c.name).join(", ") || "";
  const primaryCity = agency.coverage_city?.[0]?.name || "India";
  const primaryState = agency.coverage_state?.[0]?.name || "";

  const tags = agency.tags ? agency.tags.split(",").map((t) => t.trim()).join(", ") : "";
  const focusDetails = [agency.youtube_category, agency.meta_role, tags]
    .filter(Boolean).join(", ") || "Social Media";

  return {
    id: agency.id,
    type: agency.influencer_type || "business",
    name: agency.name || "Agency",
    role_type: agency.influencer_type === "business" ? "Business" : "Creator",
    category: agency.youtube_category || agency.meta_role || "Media",
    location: primaryCity,
    city: primaryCity,
    state: primaryState,
    description: agency.description || "Social media promotion agency",
    followers,
    price_starts_from: minPrice,
    focus_area: agency.meta_role || agency.youtube_category || "Influencer",
    focus_details: focusDetails,
    languages: agency.language?.map((l) => l.name) || ["English"],
    response_time: agency.response_time || "24h",
    verified: true,
    image: agency.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(agency.name || "A")}&background=4880FF&color=fff&size=200`,
    // Extra fields for drawer
    _agencyId: agency.id,
    _packages: packages,
    _rawAgency: agency,
  } as SocialMediaInfluencer & { _agencyId: string; _packages: SMAdPackageListItem[]; _rawAgency: SMAgency };
}

function SocialMediaPageContent({ movieId, movieName, userName, userEmail }: SocialMediaPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);

  const [allInfluencers, setAllInfluencers] = useState<SocialMediaInfluencer[]>([]);
  const [filteredInfluencers, setFilteredInfluencers] = useState<SocialMediaInfluencer[]>([]);
  const [platforms, setPlatforms] = useState<SMPlatform[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [selectedInfluencer, setSelectedInfluencer] = useState<SocialMediaInfluencer | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState("Popular");

  // Dropdowns
  const [platformDropdownOpen, setPlatformDropdownOpen] = useState(false);
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  const sortOptions = ["Popular", "Price: Low to High", "Price: High to Low"];
  const typeOptions = [
    { label: "Creator", value: "creator" },
    { label: "Business", value: "business" },
  ];

  const handleCloseSubmenu = () => setSubmenuOpen(false);
  const handleToggleSubmenu = () => setSubmenuOpen((prev) => !prev);

  // ── Load real data ──────────────────────────────────────────────────────
  const loadAgencies = useCallback(async () => {
    try {
      setLoading(true);
      const token = await getAuthToken();
      if (!token) { toast.error("Please log in"); return; }

      // Fetch all agencies from browse endpoint
      const res = await fetch(`${BASE}/api/social-media/social-media-listing/`, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      if (!res.ok) {
        console.error("Social media listing failed:", res.status);
        toast.error("Failed to load influencers");
        return;
      }

      const json = await res.json();
      // API returns { data: { results: [AgencyListItem], agency: ... } }
      // or might return a flat list — handle both shapes
      let items: AgencyListItem[] = [];

      if (Array.isArray(json?.data?.results)) {
        // Each result might be an agency+packages combo or just an agency
        items = json.data.results.map((r: any) => ({
          agency: r.agency || r,
          packages: r.packages || [],
        }));
      } else if (json?.data?.agency) {
        // Single agency response (when called without filter)
        items = [{ agency: json.data.agency, packages: json.data.results || [] }];
      }

      const influencers = items.map((item) => mapAgencyToInfluencer(item.agency, item.packages));
      setAllInfluencers(influencers);
      setFilteredInfluencers(influencers);

      if (influencers.length === 0) {
        console.log("No agencies returned, showing empty state");
      } else {
        toast.success(`Loaded ${influencers.length} influencer${influencers.length !== 1 ? "s" : ""}`);
      }
    } catch (error) {
      console.error("Error loading agencies:", error);
      toast.error("Failed to load influencers");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPlatforms = useCallback(async () => {
    try {
      const plats = await getSMPlatforms();
      setPlatforms(plats);
    } catch (e) {
      console.error("Failed to load platforms:", e);
    }
  }, []);

  useEffect(() => {
    loadAgencies();
    loadPlatforms();
  }, [loadAgencies, loadPlatforms]);

  // ── Filters ─────────────────────────────────────────────────────────────
  useEffect(() => {
    let filtered = [...allInfluencers];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (inf) =>
          inf.name.toLowerCase().includes(q) ||
          inf.description.toLowerCase().includes(q) ||
          inf.category.toLowerCase().includes(q)
      );
    }

    if (selectedTypes.length > 0) {
      filtered = filtered.filter((inf) =>
        selectedTypes.some((t) => inf.type.toLowerCase() === t.toLowerCase())
      );
    }

    if (selectedPlatforms.length > 0) {
      filtered = filtered.filter((inf) =>
        selectedPlatforms.some((p) => {
          const code = p.toLowerCase();
          return (
            (code === "youtube" && inf.followers.youtube) ||
            (code === "meta" && inf.followers.meta) ||
            (code === "twitter" && inf.followers.twitter) ||
            (code === "tiktok" && inf.followers.tiktok)
          );
        })
      );
    }

    switch (sortOption) {
      case "Price: Low to High":
        filtered.sort((a, b) => parseFloat(a.price_starts_from.replace(/[^\d]/g, "")) - parseFloat(b.price_starts_from.replace(/[^\d]/g, "")));
        break;
      case "Price: High to Low":
        filtered.sort((a, b) => parseFloat(b.price_starts_from.replace(/[^\d]/g, "")) - parseFloat(a.price_starts_from.replace(/[^\d]/g, "")));
        break;
    }

    setFilteredInfluencers(filtered);
  }, [searchQuery, selectedPlatforms, selectedTypes, sortOption, allInfluencers]);

  const handleViewProfile = (influencer: SocialMediaInfluencer) => {
    setSelectedInfluencer(influencer);
    setDetailsOpen(true);
  };

  const togglePlatform = (p: string) =>
    setSelectedPlatforms((prev) => prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]);

  const toggleType = (t: string) =>
    setSelectedTypes((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);

  const clearAllFilters = () => {
    setSelectedPlatforms([]); setSelectedTypes([]); setSearchQuery(""); setSortOption("Popular");
  };

  const hasActiveFilters = selectedPlatforms.length > 0 || selectedTypes.length > 0;

  const getGridClasses = () => {
    if (viewMode === "list") return "flex flex-col gap-5";
    return cn(
      "grid gap-3 transition-all duration-300",
      sidebarExpanded
        ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar movieId={movieId} submenuOpen={submenuOpen} setSubmenuOpen={setSubmenuOpen} />
      <TopBar
        onCloseSubmenu={handleCloseSubmenu}
        onToggleSubmenu={handleToggleSubmenu}
        sidebarExpanded={sidebarExpanded}
        userName={userName}
        userEmail={userEmail}
        movieName={movieName}
        pageName="Social Media"
        searchPlaceholder="Search influencers..."
        showFilters={false}
      />

  <motion.div className="min-h-screen"
  animate={{ marginLeft: sidebarExpanded ? 240 : 0 }}
  transition={{ type: "spring", stiffness: 300, damping: 30 }}>
        <div className="pt-[112px]">

          {/* Content Header */}
          <div className="bg-white dark:bg-card px-4 py-4 border-b border-border">
            <h1 className="text-lg font-semibold text-foreground mb-1">Social Media Influencers</h1>
            <p className="text-sm text-muted-foreground">
              Connect with top-tier creators and businesses to amplify your film&apos;s reach
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-muted border border-border rounded-full">
                {loading
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                  : <span className="text-sm font-semibold text-foreground">{filteredInfluencers.length}</span>}
                <span className="text-xs text-muted-foreground">Influencers Available</span>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-border bg-white dark:bg-card p-1 shadow-sm">
                <button onClick={() => setViewMode("grid")}
                  className={cn("px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all",
                    viewMode === "grid" ? "bg-muted text-foreground shadow-sm" : "text-muted-foreground hover:bg-muted/50")}>
                  <Grid3x3 className="w-3.5 h-3.5" /> Grid
                </button>
                <button onClick={() => setViewMode("list")}
                  className={cn("px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all",
                    viewMode === "list" ? "bg-muted text-foreground shadow-sm" : "text-muted-foreground hover:bg-muted/50")}>
                  <List className="w-3.5 h-3.5" /> List
                </button>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-card border-b border-border px-4 py-3">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px] max-w-[300px]">
                <input type="text" placeholder="Search influencers..."
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 pl-9 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background" />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Platform filter — from real API */}
              {platforms.length > 0 && (
                <div className="relative">
                  <button onClick={() => { setPlatformDropdownOpen(!platformDropdownOpen); setTypeDropdownOpen(false); setSortDropdownOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background">
                    Platform
                    {selectedPlatforms.length > 0 && (
                      <span className="px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">{selectedPlatforms.length}</span>
                    )}
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {platformDropdownOpen && (
                    <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[180px]">
                      <div className="p-2 space-y-1">
                        {platforms.map((p) => (
                          <label key={p.id} className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer">
                            <input type="checkbox" checked={selectedPlatforms.includes(p.code)}
                              onChange={() => togglePlatform(p.code)} className="w-4 h-4 rounded border-border" />
                            <span className="text-sm capitalize">{p.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Type filter */}
              <div className="relative">
                <button onClick={() => { setTypeDropdownOpen(!typeDropdownOpen); setPlatformDropdownOpen(false); setSortDropdownOpen(false); }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background">
                  Type
                  {selectedTypes.length > 0 && (
                    <span className="px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">{selectedTypes.length}</span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {typeDropdownOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[180px]">
                    <div className="p-2 space-y-1">
                      {typeOptions.map((opt) => (
                        <label key={opt.value} className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded cursor-pointer">
                          <input type="checkbox" checked={selectedTypes.includes(opt.value)}
                            onChange={() => toggleType(opt.value)} className="w-4 h-4 rounded border-border" />
                          <span className="text-sm">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sort */}
              <div className="relative ml-auto">
                <button onClick={() => { setSortDropdownOpen(!sortDropdownOpen); setPlatformDropdownOpen(false); setTypeDropdownOpen(false); }}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors bg-background min-w-[140px] justify-between">
                  <span className="text-sm">{sortOption}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {sortDropdownOpen && (
                  <div className="absolute top-full mt-2 right-0 bg-white dark:bg-card border border-border rounded-lg shadow-lg z-50 min-w-[180px]">
                    <div className="p-2 space-y-1">
                      {sortOptions.map((opt) => (
                        <button key={opt} onClick={() => { setSortOption(opt); setSortDropdownOpen(false); }}
                          className={cn("w-full text-left px-3 py-2 text-sm rounded hover:bg-muted", sortOption === opt && "bg-muted font-medium")}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Active filter tags */}
            {hasActiveFilters && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                {selectedPlatforms.map((p) => (
                  <span key={p} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 rounded-full">
                    {platforms.find((pl) => pl.code === p)?.name || p}
                    <button onClick={() => togglePlatform(p)} className="hover:bg-blue-100 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                {selectedTypes.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 rounded-full">
                    {typeOptions.find((o) => o.value === t)?.label}
                    <button onClick={() => toggleType(t)} className="hover:bg-blue-100 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                <button onClick={clearAllFilters}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 rounded-full transition-colors">
                  <X className="w-3 h-3" /> Clear all
                </button>
              </div>
            )}
          </div>

          {/* Cards */}
          <div className="p-4">
            {loading ? (
              <div className={getGridClasses()}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div key={i} className="bg-white dark:bg-card rounded-xl p-4 animate-pulse border border-border">
                    <div className="h-44 bg-muted rounded mb-4" />
                    <div className="h-6 bg-muted rounded mb-2" />
                    <div className="h-4 bg-muted rounded mb-4" />
                    <div className="h-10 bg-muted rounded" />
                  </div>
                ))}
              </div>
            ) : filteredInfluencers.length === 0 ? (
              <div className="text-center py-20">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No influencers found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters</p>
                <button onClick={clearAllFilters}
                  className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                  Clear Filters
                </button>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div key={viewMode} className={getGridClasses()}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  {filteredInfluencers.map((influencer, index) => (
                    <motion.div key={influencer.id}
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                      <SocialMediaCard influencer={influencer} onViewProfile={handleViewProfile} />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </motion.div>

      <SocialMediaDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        influencer={selectedInfluencer}
        movieId={movieId}
      />

      {(platformDropdownOpen || typeDropdownOpen || sortDropdownOpen) && (
        <div className="fixed inset-0 z-30"
          onClick={() => { setPlatformDropdownOpen(false); setTypeDropdownOpen(false); setSortDropdownOpen(false); }} />
      )}
    </div>
  );
}

export default function SocialMediaPageClient(props: SocialMediaPageClientProps) {
  return (
    <LayoutProvider>
      <CartProvider>
        <SocialMediaPageContent {...props} />
      </CartProvider>
    </LayoutProvider>
  );
}