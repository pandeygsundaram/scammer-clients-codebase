'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { ArticleCard } from '@/components/webportal/ArticleCard';
import { DisplayAdCard } from '@/components/webportal/DisplayAdCard';
import { ArticleDetailsDrawer } from '@/components/webportal/ArticleDetailsDrawer';
import { DisplayAdDetailsDrawer } from '@/components/webportal/DisplayAdDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import { webPortalAPI, type WebPortal } from '@/lib/api/webportals';
import toast from 'react-hot-toast';
import { MdOutlineArticle } from 'react-icons/md';
import { IoSettingsOutline } from 'react-icons/io5';
import { AlertCircle, Grid3x3, List } from 'lucide-react';

interface WebPortalPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

type ViewMode = 'grid' | 'list';

function WebPortalPageContent({ movieId, movieName, userName, userEmail }: WebPortalPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'articles' | 'display'>('articles');
  const [webPortals, setWebPortals] = useState<WebPortal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPortal, setSelectedPortal] = useState<WebPortal | null>(null);
  const [articleDetailsOpen, setArticleDetailsOpen] = useState(false);
  const [displayAdDetailsOpen, setDisplayAdDetailsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [submenuOpen, setSubmenuOpen] = useState(false);

  const handleCloseSubmenu = () => {
  setSubmenuOpen(false);
};


const handleToggleSubmenu = () => {
  setSubmenuOpen(prev => {
    const next = !prev;
    setSubmenuOpen(next);
    return next; 
  })
};
  useEffect(() => {
    loadWebPortals();
  }, []);

  const loadWebPortals = async () => {
    setLoading(true);
    try {
      const portals = await webPortalAPI.getAll();
      setWebPortals(portals);
      toast.success(`Loaded ${portals.length} web portals`);
    } catch (error) {
      console.error('❌ Error loading web portals:', error);
      toast.error('Failed to load web portals. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewArticleDetails = (portal: WebPortal) => {
    setSelectedPortal(portal);
    setArticleDetailsOpen(true);
  };

  const handleViewDisplayAdDetails = (portal: WebPortal) => {
    setSelectedPortal(portal);
    setDisplayAdDetailsOpen(true);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const getGridClasses = () => {
    if (viewMode === 'list') return 'flex flex-col gap-5';
    
    return cn(
      'grid gap-3 transition-all duration-300',
      sidebarExpanded
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    );
  };

  const safeMovieId = String(movieId || '');
  const safeMovieName = String(movieName || 'Project');
  const safeUserName = userName ? String(userName) : undefined;
  const safeUserEmail = userEmail ? String(userEmail) : undefined;

  return (
    <div className="min-h-screen bg-background">
     <Sidebar movieId={movieId} 
  submenuOpen={submenuOpen}
  setSubmenuOpen={setSubmenuOpen} />

      
      <TopBar 
       sidebarExpanded={sidebarExpanded}
  onCloseSubmenu={handleCloseSubmenu}   // ✅ new prop
  onToggleSubmenu={handleToggleSubmenu} // ✅ optional if you want toggle
  userName={userName}
  userEmail={userEmail}
  movieName={movieName}
  pageName="Newspaper Advertising"
  searchPlaceholder="Search newspapers..."
  showFilters={false}
      />

      <motion.div
        className="min-h-screen"
        animate={{ 
          marginLeft: sidebarExpanded ? 480 : 220 
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-[112px]">
          {/* Content Header */}
          <div className="bg-white dark:bg-card px-4 py-4 border-b border-border">
            <h1 className="text-lg font-semibold text-foreground mb-1">Web Portals</h1>
            <p className="text-sm text-muted-foreground">
              Advertise across India&apos;s leading web portals with customizable article and display ad packages
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-muted border border-border rounded-full">
                <span className="text-sm font-semibold text-foreground">{webPortals.length}</span>
                <span className="text-xs text-muted-foreground">Web Portals Available</span>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 rounded-xl border border-border bg-white dark:bg-card p-1 shadow-sm">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all',
                    viewMode === 'grid'
                      ? 'bg-muted text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted/50'
                  )}
                >
                  <Grid3x3 className="w-3.5 h-3.5" />
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all',
                    viewMode === 'list'
                      ? 'bg-muted text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted/50'
                  )}
                >
                  <List className="w-3.5 h-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white dark:bg-card px-4 border-b border-border">
            <div className="flex items-center gap-6">
              <button
                onClick={() => setActiveTab('articles')}
                className={cn(
                  "px-4 py-3 text-sm font-semibold transition-colors border-b-2 relative",
                  activeTab === 'articles'
                    ? "text-blue-600 border-blue-600"
                    : "text-gray-600 border-transparent hover:text-gray-900"
                )}
              >
                <div className="flex items-center gap-2">
                  <MdOutlineArticle className='h-5 w-5'/>  
                  Articles
                </div>
              </button>
              <button
                onClick={() => setActiveTab('display')}
                className={cn(
                  "px-4 py-3 text-sm font-semibold transition-colors border-b-2 relative",
                  activeTab === 'display'
                    ? "text-blue-600 border-blue-600"
                    : "text-gray-600 border-transparent hover:text-gray-900"
                )}
              >
                <div className="flex items-center gap-2">
                  <IoSettingsOutline className='h-5 w-5'/>
                  Display Ads
                </div>
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="p-4">
            {loading ? (
              <motion.div className={getGridClasses()} layout>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    layout
                  >
                    <div className="bg-white dark:bg-card rounded-xl p-4 animate-pulse border border-border">
                      <div className="h-44 bg-muted rounded mb-4"></div>
                      <div className="h-6 bg-muted rounded mb-2"></div>
                      <div className="h-4 bg-muted rounded mb-4"></div>
                      <div className="h-10 bg-muted rounded"></div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : webPortals.length === 0 ? (
              <div className="text-center py-20">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="w-16 h-16 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No Web Portals Available</h3>
                <p className="text-muted-foreground">Check back later for new opportunities</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div 
                  key={`${activeTab}-${viewMode}`}
                  className={getGridClasses()}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  layout
                >
                  {activeTab === 'articles' && webPortals.map((portal, index) => (
                    <motion.div
                      key={portal.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <ArticleCard
                        portal={portal}
                        onViewDetails={handleViewArticleDetails}
                        viewMode={viewMode}
                      />
                    </motion.div>
                  ))}

                  {activeTab === 'display' && webPortals.map((portal, index) => (
                    <motion.div
                      key={portal.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <DisplayAdCard
                        portal={portal}
                        onViewDetails={handleViewDisplayAdDetails}
                        viewMode={viewMode}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </motion.div>

      <ArticleDetailsDrawer
        open={articleDetailsOpen}
        onClose={() => setArticleDetailsOpen(false)}
        portal={selectedPortal}
      />

      <DisplayAdDetailsDrawer
        open={displayAdDetailsOpen}
        onClose={() => setDisplayAdDetailsOpen(false)}
        portal={selectedPortal}
      />
    </div>
  );
}

export default function WebPortalPageClient(props: WebPortalPageClientProps) {
  const safeProps = {
    movieId: String(props.movieId || ''),
    movieName: String(props.movieName || 'Project'),
    userName: props.userName ? String(props.userName) : undefined,
    userEmail: props.userEmail ? String(props.userEmail) : undefined,
  };

  return (
    <CartProvider>
      <LayoutProvider>
        <WebPortalPageContent {...safeProps} />
      </LayoutProvider>
    </CartProvider>
  );
}