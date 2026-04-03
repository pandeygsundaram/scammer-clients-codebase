'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button }   from '@/components/ui/button';
import { Input }    from '@/components/ui/input';
import { Badge }    from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import {
  Plus, Search, Copy, Power, Trash2, MoreVertical,
  AlertCircle, LayoutGrid, LayoutList, Loader2, RefreshCw,
} from 'lucide-react';
import { paidAdsAPI, type PaidAd } from '@/lib/api/PaidAds/paidAdsAPI';

interface Props {
  onCreateAd: () => void;
}

// ── Status helpers ─────────────────────────────────────────────────────────────

function statusStyle(active: boolean) {
  return active
    ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400';
}

function statusLabel(active: boolean) {
  return active ? 'Active' : 'Inactive';
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ListIndividualAds({ onCreateAd }: Props) {
  const [ads,          setAds]          = useState<PaidAd[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [searchQuery,  setSearchQuery]  = useState('');
  const [filterCat,    setFilterCat]    = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode,     setViewMode]     = useState<'list' | 'grid'>('list');
  const [togglingId,   setTogglingId]   = useState<string | null>(null);
  const [deletingId,   setDeletingId]   = useState<string | null>(null);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchAds = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await paidAdsAPI.list();
      setAds(data);
    } catch (err: any) {
      console.error('Failed to load ads:', err);
      setError(err?.message ?? 'Failed to load ads. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAds(); }, [fetchAds]);

  // ── Re-fetch when returning to this tab (parent switches tabs) ─────────────
  // exposed via a custom event so IndividualAds can trigger it after create
  useEffect(() => {
    const handler = () => fetchAds();
    window.addEventListener('paid-ads:refresh', handler);
    return () => window.removeEventListener('paid-ads:refresh', handler);
  }, [fetchAds]);

  // ── Actions ────────────────────────────────────────────────────────────────

  const handleToggle = async (ad: PaidAd) => {
    const next = !(ad.is_active ?? true);
    setTogglingId(ad.id);
    try {
      await paidAdsAPI.toggleActive(ad.id, next);
      setAds(prev => prev.map(a => a.id === ad.id ? { ...a, is_active: next } : a));
      toast.success(`Ad ${next ? 'activated' : 'deactivated'}`, {
        description: `"${ad.name}" is now ${next ? 'active' : 'inactive'}.`,
      });
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to update status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (ad: PaidAd) => {
    if (!confirm(`Delete "${ad.name}"? This cannot be undone.`)) return;
    setDeletingId(ad.id);
    try {
      await paidAdsAPI.delete(ad.id);
      setAds(prev => prev.filter(a => a.id !== ad.id));
      toast.success('Ad deleted', { description: `"${ad.name}" has been removed.` });
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to delete ad.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDuplicate = (_ad: PaidAd) => {
    toast.info('Duplicate coming soon', {
      description: 'Ad duplication will be available in the next release.',
    });
  };

  // ── Filter ─────────────────────────────────────────────────────────────────
  const categories = Array.from(new Set(ads.map(a => a.category.name)));

  const filtered = ads.filter(ad => {
    const q       = searchQuery.toLowerCase();
    const matchQ  = !q
      || ad.name.toLowerCase().includes(q)
      || ad.platform.name.toLowerCase().includes(q)
      || ad.category.name.toLowerCase().includes(q);
    const matchCat = filterCat === 'all' || ad.category.name === filterCat;
    const active   = ad.is_active ?? true;
    const matchSt  = filterStatus === 'all'
      || (filterStatus === 'active'   &&  active)
      || (filterStatus === 'inactive' && !active);
    return matchQ && matchCat && matchSt;
  });

  // ── Loading / error ────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#4880FF] mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading your ads…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50 dark:bg-red-900/10">
        <AlertCircle className="h-4 w-4 text-red-500" />
        <AlertDescription className="ml-2 text-red-700 dark:text-red-400 flex items-center justify-between">
          <span>{error}</span>
          <Button
            size="sm"
            variant="outline"
            onClick={fetchAds}
            className="ml-4 border-red-300 text-red-600 hover:bg-red-50"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Info */}
      <Alert className="border-l-4 border-[#dc2626] bg-gray-50 dark:bg-gray-900">
        <AlertCircle className="h-4 w-4 text-[#dc2626]" />
        <AlertDescription className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          <strong className="text-gray-900 dark:text-white">Individual Ads:</strong>{' '}
          Each ad represents a single placement on a specific platform with engagement-based pricing.
        </AlertDescription>
      </Alert>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
            Individual Ad Placements
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {ads.length} ad{ads.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAds}
            className="border-gray-200 dark:border-gray-700"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
          </Button>
          {/* Navigate to Create tab — no separate Sheet */}
          <Button
            className="bg-[#dc2626] hover:bg-[#b91c1c] text-white"
            onClick={onCreateAd}
          >
            <Plus className="w-4 h-4 mr-2" /> Create New Ad
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-3 lg:p-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by name, platform, category…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
            />
          </div>

          <Select value={filterCat} onValueChange={setFilterCat}>
            <SelectTrigger className="w-full lg:w-[200px] bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full lg:w-[160px] bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              className={`h-8 w-8 ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-500'}`}
              onClick={() => setViewMode('list')}
            >
              <LayoutList className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              className={`h-8 w-8 ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-500'}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-16 text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No ads found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            {ads.length === 0
              ? 'Create your first individual ad placement to get started.'
              : 'No ads match your current filters.'}
          </p>
          {ads.length === 0 && (
            <Button
              className="bg-[#dc2626] hover:bg-[#b91c1c] text-white"
              onClick={onCreateAd}
            >
              <Plus className="w-4 h-4 mr-2" /> Create Your First Ad
            </Button>
          )}
        </div>
      )}

      {/* ── LIST VIEW ──────────────────────────────────────────────────────── */}
      {viewMode === 'list' && filtered.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800/50">
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Ad Name</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Category</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Platform</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Format</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Base Price</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Tax</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Metrics</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Status</TableHead>
                  <TableHead className="text-right font-semibold text-gray-700 dark:text-gray-300">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(ad => {
                  const active     = ad.is_active ?? true;
                  const isToggling = togglingId === ad.id;
                  const isDeleting = deletingId === ad.id;
                  return (
                    <TableRow
                      key={ad.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{ad.name}</p>
                          {ad.description && (
                            <p className="text-xs text-gray-400 mt-0.5 max-w-[200px] truncate">
                              {ad.description}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{ad.category.name}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600 dark:text-gray-400">
                        {ad.platform.name}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600 dark:text-gray-400">
                        {ad.ad_format.name}
                      </TableCell>
                      <TableCell className="font-semibold text-gray-900 dark:text-white">
                        ₹{Number(ad.base_price).toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                        {ad.tax}%
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-semibold text-[#4880FF]">
                          {ad.engagement_matrics.length} metric{ad.engagement_matrics.length !== 1 ? 's' : ''}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${statusStyle(active)}`}>
                          {statusLabel(active)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-gray-400 hover:text-gray-600"
                              disabled={isToggling || isDeleting}
                            >
                              {isToggling || isDeleting
                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                : <MoreVertical className="w-4 h-4" />
                              }
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-[180px]">
                            <DropdownMenuItem onClick={() => handleDuplicate(ad)}>
                              <Copy className="w-4 h-4 mr-2" /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleToggle(ad)}>
                              <Power className="w-4 h-4 mr-2" />
                              {active ? 'Deactivate' : 'Activate'}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600 focus:text-red-600"
                              onClick={() => handleDelete(ad)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* ── GRID VIEW ──────────────────────────────────────────────────────── */}
      {viewMode === 'grid' && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(ad => {
            const active = ad.is_active ?? true;
            return (
              <div
                key={ad.id}
                className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                {/* Image / placeholder */}
                <div className="h-28 bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                  {ad.image ? (
                    <img src={ad.image} alt={ad.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-gray-300 dark:text-gray-600">
                      {ad.platform.name.charAt(0)}
                    </span>
                  )}
                </div>

                <div className="p-3 flex flex-col gap-2 flex-1">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-1">
                        {ad.name}
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-0.5">{ad.platform.name}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${statusStyle(active)}`}>
                      {statusLabel(active)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Category</p>
                      <p className="font-medium text-gray-700 dark:text-gray-300 truncate">{ad.category.name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Base Price</p>
                      <p className="font-bold text-[#4880FF]">₹{Number(ad.base_price).toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Format</p>
                      <p className="font-medium text-gray-700 dark:text-gray-300 truncate">{ad.ad_format.name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Metrics</p>
                      <p className="font-semibold text-[#4880FF]">{ad.engagement_matrics.length}</p>
                    </div>
                  </div>

                  {/* Metrics preview */}
                  {ad.engagement_matrics.length > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 border border-gray-100 dark:border-gray-700">
                      <p className="text-[10px] text-gray-400 font-medium mb-1">Engagement Metrics:</p>
                      <div className="space-y-0.5">
                        {ad.engagement_matrics.slice(0, 3).map(m => (
                          <div key={m.id} className="flex items-center justify-between text-[10px]">
                            <span className="text-gray-600 dark:text-gray-400">{m.matrics.name}</span>
                            <span className="font-semibold text-[#4880FF]">
                              ₹{Number(m.base_price).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                        {ad.engagement_matrics.length > 3 && (
                          <p className="text-[10px] text-gray-400 italic">
                            +{ad.engagement_matrics.length - 3} more
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Card actions */}
                  <div className="mt-auto flex items-center gap-1.5 pt-1">
                    <Button
                      variant="outline"
                      className="flex-1 h-7 text-[11px] font-semibold border-gray-200 dark:border-gray-700 hover:bg-gray-50"
                      onClick={() => handleToggle(ad)}
                      disabled={togglingId === ad.id}
                    >
                      {togglingId === ad.id
                        ? <Loader2 className="w-3 h-3 animate-spin" />
                        : <Power className="w-3 h-3 mr-1.5" />
                      }
                      {active ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 border-gray-200 dark:border-gray-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                      onClick={() => handleDelete(ad)}
                      disabled={deletingId === ad.id}
                    >
                      {deletingId === ad.id
                        ? <Loader2 className="w-3 h-3 animate-spin" />
                        : <Trash2 className="w-3 h-3" />
                      }
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
