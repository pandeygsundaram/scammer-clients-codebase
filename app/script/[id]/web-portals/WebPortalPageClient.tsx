// app/script/[id]/web-portals/WebPortalPageClient.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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

interface WebPortalPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

function WebPortalPageContent({ movieId, movieName, userName, userEmail }: WebPortalPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'articles' | 'display'>('display');
  const [webPortals, setWebPortals] = useState<WebPortal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPortal, setSelectedPortal] = useState<WebPortal | null>(null);
  const [articleDetailsOpen, setArticleDetailsOpen] = useState(false);
  const [displayAdDetailsOpen, setDisplayAdDetailsOpen] = useState(false);

  // Debug props
  useEffect(() => {
    console.log('🔍 WebPortalPageContent Props:', {
      movieId: { value: movieId, type: typeof movieId },
      movieName: { value: movieName, type: typeof movieName },
      userName: { value: userName, type: typeof userName },
      userEmail: { value: userEmail, type: typeof userEmail },
    });
  }, [movieId, movieName, userName, userEmail]);

  // Load web portals on mount
  useEffect(() => {
    loadWebPortals();
  }, []);

  const loadWebPortals = async () => {
    setLoading(true);
    try {
      const portals = await webPortalAPI.getAll();
      setWebPortals(portals);
      console.log('✅ Loaded web portals:', portals.length);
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

  // ✅ CRITICAL: Ensure all string props are actually strings
  const safeMovieId = String(movieId || '');
  const safeMovieName = String(movieName || 'Project');
  const safeUserName = userName ? String(userName) : undefined;
  const safeUserEmail = userEmail ? String(userEmail) : undefined;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar movieId={safeMovieId} onDepartmentToggle={handleSidebarToggle} />
      
      <TopBar 
        sidebarExpanded={sidebarExpanded}
        userName={safeUserName}
        userEmail={safeUserEmail}
        movieName={safeMovieName}
        pageName="Web Portals"
      />

      <motion.div
        className="min-h-screen"
        animate={{ 
          marginLeft: sidebarExpanded ? 480 : 220 
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-[200px]">
          {/* Breadcrumb */}
          {/* <div className="px-6 py-3 bg-white border-b border-gray-200">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Market Reacher</span>
              <span>{'>'}</span>
              <span className="text-gray-900 font-medium">Web Portals</span>
            </div>
          </div> */}

          {/* Header */}
          <div className="bg-white px-6 py-4 border-b border-gray-200">
            <h1 className="text-xl font-bold text-gray-900 mb-1">Web Portals</h1>
            <p className="text-sm text-gray-600">
              Advertise across India&apos;s leading web portals with customizable article and display ad packages.
            </p>
          </div>

          {/* Tabs */}
          <div className="bg-white px-6 border-b border-gray-200">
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
                  <span><MdOutlineArticle className='h-5 w-5'/></span>  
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
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : webPortals.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No web portals available at the moment.</p>
              </div>
            ) : (
              <motion.div 
                className={cn(
                  "grid gap-4 transition-all duration-300",
                  sidebarExpanded 
                    ? "grid-cols-1 md:grid-cols-2" 
                    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                )}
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
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Separate Drawers */}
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
  
  // ✅ Ensure all props are strings with extra safety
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