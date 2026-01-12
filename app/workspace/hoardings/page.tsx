// app/workspace/inventory/hoardings/page.tsx - UPDATED WITH EDIT

'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

import { AgencyTopBar } from '@/components/workspace/layout/AgencyTopBar';
import { BillboardStats } from '@/components/workspace/hoardings/BillboardStats';
import { BillboardFilters } from '@/components/workspace/hoardings/BillboardFilters';
import { BillboardGrid } from '@/components/workspace/hoardings/BillboardGrid';
import { CreateBillboardDrawer } from '@/components/workspace/hoardings/CreateBillboardDrawer';
import { BillboardDetailsDrawer } from '@/components/workspace/hoardings/BillboardDetailsDrawer';

import { MOCK_BILLBOARDS, Billboard } from '@/types/billboard';
import { hoardingAPI } from '@/lib/api/hoarding';
import toast from 'react-hot-toast';

export default function HoardingsPage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedBillboard, setSelectedBillboard] = useState<Billboard | null>(null);
  const [editBillboardId, setEditBillboardId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  // Stats
  const stats = useMemo(() => ({
    total: MOCK_BILLBOARDS.length,
    available: MOCK_BILLBOARDS.filter(b => b.status === 'available').length,
    booked: MOCK_BILLBOARDS.filter(b => b.status === 'booked').length,
    maintenance: MOCK_BILLBOARDS.filter(b => b.status === 'maintenance').length,
  }), []);

  // Filtering
  const filteredBillboards = useMemo(() => {
    let result = [...MOCK_BILLBOARDS];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(b =>
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q)
      );
    }

    if (statusFilter) {
      result = result.filter(b => b.status === statusFilter);
    }

    if (cityFilter) {
      result = result.filter(b => b.city.toLowerCase() === cityFilter.toLowerCase());
    }

    if (typeFilter) {
      result = result.filter(
        b => b.litType.toLowerCase().replace(/\s+/g, '-') === typeFilter
      );
    }

    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.pricePerDay - b.pricePerDay);
        break;
      case 'price-high':
        result.sort((a, b) => b.pricePerDay - a.pricePerDay);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [searchQuery, statusFilter, cityFilter, typeFilter, sortBy]);

  const handleEdit = (billboard: Billboard) => {
    setEditBillboardId(billboard.id);
    setIsDrawerOpen(true);
  };

  const handleView = (billboard: Billboard) => {
    setSelectedBillboard(billboard);
    setIsDetailsOpen(true);
  };

  const handleDelete = async (billboard: Billboard) => {
    if (!confirm(`Are you sure you want to delete "${billboard.name}"?`)) {
      return;
    }

    try {
      // Implement delete API call
      // await hoardingAPI.deleteBillboard(billboard.id);
      toast.success('Billboard deleted successfully');
      // Refresh list
    } catch (error: any) {
      console.error('Error deleting billboard:', error);
      toast.error(error.message || 'Failed to delete billboard');
    }
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setEditBillboardId(null);
  };

  return (
    <>
      <AgencyTopBar userName="Sam" userRole="Admin" accountType="Agency" />

      <main className="flex-1 overflow-y-auto pt-16">
        <div className="p-4 md:p-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-xl p-4 md:p-6 mb-6"
          >
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">Billboard Inventory</h1>
                <p className="text-muted-foreground">
                  Create and manage your billboard inventory
                </p>
              </div>

              <button
                onClick={() => {
                  setEditBillboardId(null);
                  setIsDrawerOpen(true);
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90"
              >
                <Plus className="w-5 h-5" />
                Create Billboard
              </button>
            </div>
          </motion.div>

          {/* Stats */}
          <BillboardStats {...stats} />

          {/* Filters */}
          <div className="my-6">
            <BillboardFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              cityFilter={cityFilter}
              onCityFilterChange={setCityFilter}
              formatFilter={formatFilter}
              onFormatFilterChange={setFormatFilter}
              typeFilter={typeFilter}
              onTypeFilterChange={setTypeFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
          </div>

          {/* Grid */}
          <BillboardGrid
            billboards={filteredBillboards}
            viewMode={viewMode}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </main>

      {/* Drawers */}
      <CreateBillboardDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        editBillboardId={editBillboardId}
      />

      <BillboardDetailsDrawer
        billboard={selectedBillboard}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />
    </>
  );
}