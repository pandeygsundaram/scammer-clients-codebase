import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Plus, Edit, Power, Trash2, MoreVertical, Gift,
  TrendingUp, Percent, Eye, AlertCircle, Package,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

const bundles = [
  { id: 'BUN001', name: 'Social Media Mega Pack',    platforms: ['Meta', 'YouTube', 'Instagram'], discount: '20%', validTill: '2025-12-31', status: 'Active', packagesIncluded: 3, totalSales: 45 },
  { id: 'BUN002', name: 'Search Dominance Bundle',   platforms: ['Google', 'Apple'],              discount: '15%', validTill: '2025-11-30', status: 'Active', packagesIncluded: 2, totalSales: 28 },
  { id: 'BUN003', name: 'Festive Season Special',    platforms: ['Meta', 'YouTube', 'Display'],   discount: '25%', validTill: '2025-12-15', status: 'Active', packagesIncluded: 4, totalSales: 67 },
  { id: 'BUN004', name: 'Mobile App Launch Kit',     platforms: ['Apple', 'Google', 'Meta'],      discount: '18%', validTill: '2026-01-31', status: 'Draft',  packagesIncluded: 3, totalSales: 0  },
];

function statusStyle(status: string) {
  if (status === 'Active') return 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400';
  return 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400';
}

interface BundlesOffersProps {
  onAddBundle: () => void;
}

export function BundlesOffers({ onAddBundle }: BundlesOffersProps) {
  const handleView   = (name: string) => toast.info(`Viewing ${name}`,  { description: 'Opening bundle details...' });
  const handleEdit   = (name: string) => toast.info(`Editing ${name}`,  { description: 'Bundle editing feature coming soon' });
  const handleDelete = (name: string) => toast.error(`Deleted ${name}`, { description: 'This bundle has been removed' });
  const handleToggle = (name: string, status: string) => {
    const next = status === 'Active' ? 'Paused' : 'Active';
    toast.success(`Bundle ${next}`, { description: `${name} is now ${next.toLowerCase()}` });
  };

  const stats = [
    { label: 'Active Bundles',   value: bundles.filter(b => b.status === 'Active').length,       icon: Gift,    color: 'text-[#4880FF]' },
    { label: 'Total Sales',      value: bundles.reduce((s, b) => s + b.totalSales, 0),            icon: TrendingUp, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Avg. Discount',    value: '19.5%',                                                  icon: Percent, color: 'text-[#dc2626]' },
    { label: 'Packages Bundled', value: bundles.reduce((s, b) => s + b.packagesIncluded, 0),      icon: Package, color: 'text-amber-600 dark:text-amber-400' },
  ];

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Info */}
      <Alert className="border-l-4 border-[#4880FF] bg-blue-50/50 dark:bg-blue-900/10">
        <AlertCircle className="h-4 w-4 text-[#4880FF]" />
        <AlertDescription className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          <strong className="text-gray-900 dark:text-white">Bundles & Offers:</strong>{' '}
          Combine multiple individual ad packages into discounted bundles. Set promotional pricing and validity periods.
        </AlertDescription>
      </Alert>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Discount Bundles</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Combine packages with promotional pricing</p>
        </div>
        <Button onClick={onAddBundle} className="bg-[#dc2626] hover:bg-[#b91c1c] text-white w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" /> Add New Bundle
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
              </div>
              <Icon className="w-5 h-5 text-gray-300 dark:text-gray-600" />
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 dark:bg-gray-800/50">
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300 min-w-[200px]">Bundle Name</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300 min-w-[200px]">Platforms</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Packages</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Discount</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Valid Till</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Total Sales</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Status</TableHead>
                <TableHead className="text-right font-semibold text-gray-700 dark:text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bundles.map(bundle => (
                <TableRow key={bundle.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{bundle.name}</p>
                      <p className="text-xs text-gray-400 font-mono">{bundle.id}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {bundle.platforms.map((p, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{p}</Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {bundle.packagesIncluded} packages
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-[#dc2626]/10 text-[#dc2626]">
                      {bundle.discount} OFF
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500 dark:text-gray-400">{bundle.validTill}</TableCell>
                  <TableCell className="font-semibold text-gray-900 dark:text-white">{bundle.totalSales}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${statusStyle(bundle.status)}`}>
                      {bundle.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-600">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[180px]">
                        <DropdownMenuItem onClick={() => handleView(bundle.name)}><Eye className="w-4 h-4 mr-2" />View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(bundle.name)}><Edit className="w-4 h-4 mr-2" />Edit Bundle</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleToggle(bundle.name, bundle.status)}><Power className="w-4 h-4 mr-2" />{bundle.status === 'Active' ? 'Pause' : 'Activate'}</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(bundle.name)}><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {bundles.length === 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 p-12 text-center shadow-sm">
          <Gift className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No Bundles Yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4 text-sm">Create your first bundle by combining multiple packages with a discount.</p>
          <Button onClick={onAddBundle} className="bg-[#dc2626] hover:bg-[#b91c1c] text-white">
            <Plus className="w-4 h-4 mr-2" /> Add New Bundle
          </Button>
        </div>
      )}
    </div>
  );
}
