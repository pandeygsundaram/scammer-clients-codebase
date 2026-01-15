'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { ProductCard } from '@/components/posters/ProductCard'
import { ProductDetailDrawer } from '@/components/posters/ProductDetailsDrawer';
import { sampleProducts } from '@/lib/products';
import { Product } from '@/types/product';

const Index = () => {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setTimeout(() => setSelectedProduct(null), 300);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar onDepartmentToggle={(isOpen) => setSidebarExpanded(isOpen)} />

      {/* Top Bar */}
      <TopBar
        sidebarExpanded={sidebarExpanded}
        userName="John Doe"
        userEmail="john@cineartery.com"
        movieName="Avatar 3"
        pageName="Flex & Poster"
        searchPlaceholder="Search products..."
        showFilters={true}
      />

      {/* Main Content */}
      <motion.main
        className="pt-44 lg:pt-48 pb-8 px-4 lg:px-6"
        animate={{
          marginLeft: sidebarExpanded ? 480 : 220,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 lg:gap-6">
          {sampleProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <ProductCard
                product={product}
                onViewDetails={handleViewDetails}
              />
            </motion.div>
          ))}
        </div>
      </motion.main>

      {/* Product Detail Drawer */}
      <ProductDetailDrawer
        product={selectedProduct}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
      />
    </div>
  );
};

export default Index;
