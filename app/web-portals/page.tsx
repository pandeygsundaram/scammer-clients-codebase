// app/web-portals/page.tsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { WebPortalCard } from '@/components/webportal/WebPortalCard';
import { WebPortalDetailsDrawer } from '@/components/webportal/WebPortalDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';

// Type definition
export interface WebPortal {
  id: string;
  name: string;
  type: 'News' | 'Entertainment' | 'Sports';
  location: string;
  rating: number;
  viewers: string;
  description: string;
  language: string;
  demographics: string;
  image: string;
  featured?: boolean;
  impact: string;
  duration: string;
}

// Mock data
const mockPortals: WebPortal[] = [
  {
    id: '1',
    name: 'Times of India',
    type: 'News',
    location: 'Mumbai',
    rating: 4.7,
    viewers: '7K-15M+ Viewers',
    description: "India's most-read English news channel with fastest breaking news coverage. Dominates news viewership across the country with aggressive reporting and engaging debates.",
    language: 'English',
    demographics: 'Age 22-40',
    image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800',
    featured: true,
    impact: 'High reach',
    duration: '7 days',
  },
  {
    id: '2',
    name: 'Hindustan Times',
    type: 'News',
    location: 'Delhi',
    rating: 4.5,
    viewers: '5M-10M+ Viewers',
    description: "Leading English daily with comprehensive coverage of national and international news.",
    language: 'English',
    demographics: 'Age 25-45',
    image: 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800',
    featured: false,
    impact: 'High reach',
    duration: '7 days',
  },
  {
    id: '3',
    name: 'Indian Express',
    type: 'News',
    location: 'Delhi',
    rating: 4.6,
    viewers: '4M-8M+ Viewers',
    description: "Trusted news source with in-depth analysis and investigative journalism.",
    language: 'English',
    demographics: 'Age 30-50',
    image: 'https://images.unsplash.com/photo-1523995462485-3d171b5c8fa9?w=800',
    featured: false,
    impact: 'High reach',
    duration: '5 days',
  },
  {
    id: '4',
    name: 'The Hindu',
    type: 'News',
    location: 'Chennai',
    rating: 4.8,
    viewers: '3M-7M+ Viewers',
    description: "India's national newspaper of record with quality journalism and editorial independence.",
    language: 'English',
    demographics: 'Age 28-48',
    image: 'https://images.unsplash.com/photo-1586339949216-35c2747a0e63?w=800',
    featured: true,
    impact: 'Medium reach',
    duration: '7 days',
  },
  {
    id: '5',
    name: 'NDTV',
    type: 'News',
    location: 'Mumbai',
    rating: 4.4,
    viewers: '6M-12M+ Viewers',
    description: "Premier news network with 24/7 coverage and award-winning journalism.",
    language: 'Multi Language',
    demographics: 'Age 25-45',
    image: 'https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=800',
    featured: false,
    impact: 'High reach',
    duration: '7 days',
  },
  {
    id: '6',
    name: 'Republic TV',
    type: 'News',
    location: 'Mumbai',
    rating: 4.3,
    viewers: '5M-11M+ Viewers',
    description: "India's fastest-growing news channel with bold and fearless journalism.",
    language: 'English',
    demographics: 'Age 22-42',
    image: 'https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?w=800',
    featured: false,
    impact: 'High reach',
    duration: '5 days',
  },
];

function WebPortalPageContent() {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [selectedPortal, setSelectedPortal] = useState<WebPortal | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const handleViewDetails = (portal: WebPortal) => {
    setSelectedPortal(portal);
    setDetailsOpen(true);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar onDepartmentToggle={handleSidebarToggle} />
      
      <TopBar sidebarExpanded={sidebarExpanded} />

      <motion.div
        className="min-h-screen"
        animate={{ 
          marginLeft: sidebarExpanded ? 480 : 220 
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-[200px]">
          {/* Breadcrumb */}
          <div className="px-4 py-3 bg-white border-b border-gray-200">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Market Reacher</span>
              <span>{'>'}</span>
              <span className="text-gray-900 font-medium">Print media</span>
            </div>
          </div>

          {/* Header */}
          <div className="bg-white px-4 py-4 border-b border-gray-200">
            <h1 className="text-lg font-semibold text-gray-900 mb-1">Web Portals</h1>
            <p className="text-sm text-gray-600">
              Advertise across India&apos;s leading OTT platforms with customizable video and display ad packages.
            </p>
          </div>

          {/* Tabs */}
          <div className="bg-white px-4 border-b border-gray-200">
            <div className="flex items-center gap-6">
              <button className="px-4 py-3 text-sm font-semibold text-gray-600 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-300 transition-colors">
                <div className="flex items-center gap-2">
                  <span>📄</span>
                  Articles
                </div>
              </button>
              <button className="px-4 py-3 text-sm font-semibold text-blue-600 border-b-2 border-blue-600">
                <div className="flex items-center gap-2">
                  <span>🎨</span>
                  Display Ads
                </div>
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="p-4">
            <motion.div 
              className={cn(
                "grid gap-3 transition-all duration-300",
                sidebarExpanded 
                  ? "grid-cols-1 md:grid-cols-2" 
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              )}
              layout
            >
              {mockPortals.map((portal, index) => (
                <motion.div
                  key={portal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  layout
                >
                  <WebPortalCard
                    portal={portal}
                    onViewDetails={handleViewDetails}
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.div>

      <WebPortalDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        portal={selectedPortal}
      />
    </div>
  );
}

export default function WebPortalPage() {
  return (
    <CartProvider>
      <LayoutProvider>
        <WebPortalPageContent />
      </LayoutProvider>
    </CartProvider>
  );
}