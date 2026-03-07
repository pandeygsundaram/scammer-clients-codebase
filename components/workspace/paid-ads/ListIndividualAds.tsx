import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Plus, Search, Edit, Copy, Power, Trash2, MoreVertical,
  Eye, TrendingUp, AlertCircle, LayoutGrid, LayoutList,
  ThumbsUp, MessageCircle, Share2, MousePointer, Download, UserPlus,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { CreateIndividualAd } from './CreateIndividualAd';

interface ListIndividualAdsProps {
  onCreateAd: () => void;
}

const individualAds = [
  { id: 'IAD-001', name: 'YouTube Pre-Roll Video Ad',  platform: 'YouTube', format: 'In-Stream Video', duration: '30 sec', baseRate: '₹500', metrics: 'Views (₹0.05), Likes (₹1), Comments (₹3)',                          status: 'Active', impressions: '12.5K', lastUpdated: '2 hours ago' },
  { id: 'IAD-002', name: 'Instagram Story Ad',         platform: 'Meta',    format: 'Story',           duration: '15 sec', baseRate: '₹350', metrics: 'Views (₹0.04), Likes (₹0.8), Shares (₹2)',                         status: 'Active', impressions: '8.2K',  lastUpdated: '5 hours ago' },
  { id: 'IAD-003', name: 'Google Display Banner',      platform: 'Google',  format: 'Display Banner',  duration: 'Static', baseRate: '₹200', metrics: 'Clicks (₹5), Views (₹0.03)',                                      status: 'Active', impressions: '25.4K', lastUpdated: '1 day ago' },
  { id: 'IAD-004', name: 'Facebook Feed Video',        platform: 'Meta',    format: 'Feed Post',       duration: '60 sec', baseRate: '₹800', metrics: 'Views (₹0.06), Likes (₹1.2), Comments (₹3.5), Shares (₹2.5)',    status: 'Draft',  impressions: '0',     lastUpdated: '3 days ago' },
  { id: 'IAD-005', name: 'YouTube Shorts Ad',          platform: 'YouTube', format: 'Shorts',          duration: '15 sec', baseRate: '₹400', metrics: 'Views (₹0.04), Likes (₹0.9), Subscribers (₹12)',                 status: 'Active', impressions: '18.7K', lastUpdated: '12 hours ago' },
  { id: 'IAD-006', name: 'Apple Search Ad',            platform: 'Apple',   format: 'Search Ad',       duration: 'Static', baseRate: '₹600', metrics: 'Clicks (₹6), Installs (₹20)',                                    status: 'Paused', impressions: '4.1K',  lastUpdated: '1 week ago' },
];

function statusStyle(status: string) {
  if (status === 'Active') return 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400';
  if (status === 'Draft')  return 'bg-amber-50  dark:bg-amber-900/20  text-amber-700  dark:text-amber-400';
  return 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400';
}

export function ListIndividualAds({ onCreateAd }: ListIndividualAdsProps) {
  const [searchQuery,    setSearchQuery]    = useState('');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [filterStatus,   setFilterStatus]   = useState('all');
  const [isCreateOpen,   setIsCreateOpen]   = useState(false);
  const [viewMode,       setViewMode]       = useState<'list' | 'grid'>('list');

  const handleEdit      = (name: string) => toast.info(`Editing ${name}`,      { description: 'Ad editing feature coming soon' });
  const handleDuplicate = (name: string) => toast.success(`Duplicated ${name}`,{ description: 'A copy has been created in draft mode' });
  const handleDelete    = (name: string) => toast.error(`Deleted ${name}`,     { description: 'This ad has been removed from your listings' });
  const handleView      = (name: string) => toast.info(`Viewing ${name}`,      { description: 'Opening ad details...' });
  const handleToggle    = (name: string, status: string) => {
    const next = status === 'Active' ? 'Paused' : 'Active';
    toast.success(`Ad ${next}`, { description: `${name} is now ${next.toLowerCase()}` });
  };

  const filtered = individualAds.filter(ad => {
    const q = searchQuery.toLowerCase();
    const matchSearch   = !q || ad.name.toLowerCase().includes(q) || ad.platform.toLowerCase().includes(q);
    const matchPlatform = filterPlatform === 'all' || ad.platform.toLowerCase() === filterPlatform;
    const matchStatus   = filterStatus   === 'all' || ad.status.toLowerCase()   === filterStatus;
    return matchSearch && matchPlatform && matchStatus;
  });

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Info */}
      <Alert className="border-l-4 border-[#dc2626] bg-gray-50 dark:bg-gray-900">
        <AlertCircle className="h-4 w-4 text-[#dc2626]" />
        <AlertDescription className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          <strong className="text-gray-900 dark:text-white">Individual Ads:</strong>{' '}
          Each ad represents a single placement on a specific platform with custom engagement pricing.
        </AlertDescription>
      </Alert>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Individual Ad Placements</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your standalone advertising campaigns</p>
        </div>
        <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <SheetTrigger asChild>
            <Button className="bg-[#dc2626] hover:bg-[#b91c1c] text-white w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" /> Create New Ad
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-[960px] sm:w-[90vw] p-0 overflow-y-auto [&>button>svg]:w-6 [&>button>svg]:h-6 [&>button]:h-10 [&>button]:w-10">
            <SheetHeader className="sr-only">
              <SheetTitle>Create New Ad</SheetTitle>
              <SheetDescription>Fill out the form to create a new individual ad placement.</SheetDescription>
            </SheetHeader>
            <div className="h-full overflow-y-auto p-6">
              <CreateIndividualAd onSuccess={() => setIsCreateOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-3 lg:p-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search ads..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700" />
          </div>
          <Select value={filterPlatform} onValueChange={setFilterPlatform}>
            <SelectTrigger className="w-full lg:w-[180px] bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <SelectValue placeholder="Platform" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="google">Google</SelectItem>
              <SelectItem value="meta">Meta</SelectItem>
              <SelectItem value="youtube">YouTube</SelectItem>
              <SelectItem value="apple">Apple</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full lg:w-[180px] bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
            <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className={`h-8 w-8 ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-500'}`} onClick={() => setViewMode('list')}>
              <LayoutList className="w-4 h-4" />
            </Button>
            <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className={`h-8 w-8 ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-500'}`} onClick={() => setViewMode('grid')}>
              <LayoutGrid className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* List View */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800/50">
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Ad Name</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Platform</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Format</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Duration</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Base Rate</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300 min-w-[200px]">Metrics</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Impressions</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Status</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Updated</TableHead>
                  <TableHead className="text-right font-semibold text-gray-700 dark:text-gray-300">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-12 text-gray-400 dark:text-gray-500">
                      No ads found matching your criteria.
                    </TableCell>
                  </TableRow>
                ) : filtered.map(ad => (
                  <TableRow key={ad.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <TableCell>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{ad.name}</p>
                        <p className="text-xs text-gray-400 font-mono">{ad.id}</p>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{ad.platform}</Badge></TableCell>
                    <TableCell className="text-sm text-gray-600 dark:text-gray-400">{ad.format}</TableCell>
                    <TableCell className="text-sm text-gray-600 dark:text-gray-400">{ad.duration}</TableCell>
                    <TableCell className="font-semibold text-gray-900 dark:text-white">{ad.baseRate}</TableCell>
                    <TableCell className="max-w-[200px]">
                      <span className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{ad.metrics}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-semibold text-[#4880FF]">{ad.impressions}</span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${statusStyle(ad.status)}`}>
                        {ad.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-gray-400 dark:text-gray-500">{ad.lastUpdated}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-600">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[180px]">
                          <DropdownMenuItem onClick={() => handleView(ad.name)}><Eye className="w-4 h-4 mr-2" />View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(ad.name)}><Edit className="w-4 h-4 mr-2" />Edit Ad</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDuplicate(ad.name)}><Copy className="w-4 h-4 mr-2" />Duplicate</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleToggle(ad.name, ad.status)}><Power className="w-4 h-4 mr-2" />{ad.status === 'Active' ? 'Pause' : 'Activate'}</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(ad.name)}><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(ad => (
            <div key={ad.id} className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
              <div className="h-28 bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1602333869619-f05b7f19d3c9?auto=format&fit=crop&w=600&q=80" alt={ad.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-3 flex flex-col gap-2 flex-1">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-1">{ad.name}</h3>
                    <p className="text-[10px] text-gray-400 font-mono mt-0.5">{ad.id}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${statusStyle(ad.status)}`}>{ad.status}</span>
                </div>

                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                  <div><p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Platform</p><p className="font-medium text-gray-700 dark:text-gray-300">{ad.platform}</p></div>
                  <div><p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Rate</p><p className="font-medium text-gray-700 dark:text-gray-300">{ad.baseRate}/day</p></div>
                  <div><p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Format</p><p className="font-medium text-gray-700 dark:text-gray-300">{ad.format}</p></div>
                  <div><p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Views</p><p className="font-semibold text-[#4880FF]">{ad.impressions}</p></div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 border border-gray-100 dark:border-gray-700">
                  <p className="text-[10px] text-gray-400 font-medium mb-1">Metrics:</p>
                  <div className="space-y-0.5">
                    {ad.metrics.split(',').map((m, i) => {
                      const parts = m.trim().match(/^(.*) \((.*)\)$/);
                      if (!parts) return null;
                      let Icon: React.ElementType = TrendingUp;
                      if (parts[1].includes('View'))       Icon = Eye;
                      else if (parts[1].includes('Like'))  Icon = ThumbsUp;
                      else if (parts[1].includes('Comment')) Icon = MessageCircle;
                      else if (parts[1].includes('Share')) Icon = Share2;
                      else if (parts[1].includes('Click')) Icon = MousePointer;
                      else if (parts[1].includes('Install')) Icon = Download;
                      else if (parts[1].includes('Subscriber')) Icon = UserPlus;
                      return (
                        <div key={i} className="flex items-center justify-between text-[10px]">
                          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                            <Icon className="w-3 h-3 text-[#4880FF]" />
                            <span className="font-medium">{parts[1]}</span>
                          </div>
                          <span className="font-semibold text-[#4880FF]">{parts[2]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-auto flex items-center gap-1.5 pt-1">
                  <Button variant="outline" className="flex-1 h-7 text-[11px] font-semibold border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800" onClick={() => handleEdit(ad.name)}>
                    <Edit className="w-3 h-3 mr-1.5" /> Edit
                  </Button>
                  <Button variant="outline" size="icon" className="h-7 w-7 border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-gray-50" onClick={() => handleView(ad.name)}>
                    <Eye className="w-3 h-3" />
                  </Button>
                  <Button variant="outline" size="icon" className="h-7 w-7 border-gray-200 dark:border-gray-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleDelete(ad.name)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}