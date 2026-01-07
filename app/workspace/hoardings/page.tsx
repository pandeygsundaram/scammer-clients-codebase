'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

import { AgencyTopBar } from '@/components/workspace/layout/AgencyTopBar';
import { BillboardStats } from '@/components/workspace/hoardings/BillboardStats';
import { BillboardFilters } from '@/components/workspace/hoardings/BillboardFilters';
import { BillboardGrid } from '@/components/workspace/hoardings/BillboardGrid';
import { CreateBillboardDrawer } from '@/components/workspace/hoardings/CreateBillboardDrawer';
import { BillboardDetailsDrawer } from '@/components/workspace/hoardings/BillboardDetailsDrawer';

import { MOCK_BILLBOARDS, Billboard } from '@/types/billboard';

export default function BillboardPage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedBillboard, setSelectedBillboard] = useState<Billboard | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  /* ---------------- STATS ---------------- */
  const stats = useMemo(() => ({
    total: MOCK_BILLBOARDS.length,
    available: MOCK_BILLBOARDS.filter(b => b.status === 'available').length,
    booked: MOCK_BILLBOARDS.filter(b => b.status === 'booked').length,
    maintenance: MOCK_BILLBOARDS.filter(b => b.status === 'maintenance').length,
  }), []);

  /* ---------------- FILTERING ---------------- */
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

  return (
    <>
      {/* TOP BAR ONLY */}
      <AgencyTopBar userName="Sam" userRole="Admin" accountType="Agency" />

      {/* ✅ SCROLLABLE CONTENT */}
      <main className="flex-1 overflow-y-auto pt-16">
        <div className="p-4 md:p-6">

          {/* HEADER */}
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
                onClick={() => setIsDrawerOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90"
              >
                <Plus className="w-5 h-5" />
                Create Billboard
              </button>
            </div>
          </motion.div>

          {/* STATS */}
          <BillboardStats {...stats} />

          {/* FILTERS */}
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

          {/* GRID */}
          <BillboardGrid
            billboards={filteredBillboards}
            viewMode={viewMode}
            onView={(b) => {
              setSelectedBillboard(b);
              setIsDetailsOpen(true);
            }}
            onEdit={(b) => console.log('edit', b)}
            onDelete={(b) => console.log('delete', b)}
          />
        </div>
      </main>

      {/* DRAWERS */}
      <CreateBillboardDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      <BillboardDetailsDrawer
        billboard={selectedBillboard}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />
    </>
  );
}
