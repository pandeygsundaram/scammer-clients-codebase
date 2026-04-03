import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Plus, Search, Edit, Copy, Power, Trash2, MoreVertical,
  Package as PackageIcon, Eye, TrendingUp, AlertCircle,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { packages } from '@/types/packagesData';

interface AdPackagesProps {
  onAddPackage: () => void;
}

function statusStyle(status: string) {
  if (status === 'Active') return 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400';
  return 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400';
}

export function AdPackages({ onAddPackage }: AdPackagesProps) {
  const [searchQuery,    setSearchQuery]    = useState('');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [filterStatus,   setFilterStatus]   = useState('all');

  const handleEdit      = (name: string) => toast.info(`Editing ${name}`,      { description: 'Package editing feature coming soon' });
  const handleDuplicate = (name: string) => toast.success(`Duplicated ${name}`,{ description: 'A copy has been created in draft mode' });
  const handleDelete    = (name: string) => toast.error(`Deleted ${name}`,     { description: 'This package has been removed' });
  const handleView      = (name: string) => toast.info(`Viewing ${name}`,      { description: 'Opening package details...' });
  const handleToggle    = (name: string, status: string) => {
    const next = status === 'Active' ? 'Paused' : 'Active';
    toast.success(`Package ${next}`, { description: `${name} is now ${next.toLowerCase()}` });
  };

  const stats = [
    { label: 'Total Packages', value: packages.length,                                   color: 'text-gray-900 dark:text-white',    icon: PackageIcon },
    { label: 'Active',         value: packages.filter(p => p.status === 'Active').length, color: 'text-emerald-600 dark:text-emerald-400', icon: TrendingUp },
    { label: 'Draft',          value: packages.filter(p => p.status === 'Draft').length,  color: 'text-amber-600  dark:text-amber-400',   icon: Edit },
    { label: 'Platforms',      value: new Set(packages.map(p => p.platform)).size,        color: 'text-[#4880FF]',                   icon: PackageIcon },
  ];

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Info */}
      <Alert className="border-l-4 border-[#dc2626] bg-gray-50 dark:bg-gray-900">
        <AlertCircle className="h-4 w-4 text-[#dc2626]" />
        <AlertDescription className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          <strong className="text-gray-900 dark:text-white">Individual Ad Packages:</strong>{' '}
          Each package represents a standalone advertising campaign. Set custom pricing models and engagement metrics.
        </AlertDescription>
      </Alert>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Individual Ad Packages</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage standalone advertising campaigns</p>
        </div>
        <Button onClick={onAddPackage} className="bg-[#dc2626] hover:bg-[#b91c1c] text-white w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" /> Add New Package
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

      {/* Toolbar */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-3 lg:p-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search packages..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700" />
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
              <SelectItem value="display">Display</SelectItem>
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
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 dark:bg-gray-800/50">
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300 min-w-[200px]">Package Name</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Platform</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Ad Type</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Pricing Model</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Base Rate</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300 min-w-[180px]">Metrics</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Status</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Updated</TableHead>
                <TableHead className="text-right font-semibold text-gray-700 dark:text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-gray-400">No packages found.</TableCell>
                </TableRow>
              ) : packages.map(pkg => (
                <TableRow key={pkg.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{pkg.name}</p>
                      <p className="text-xs text-gray-400 font-mono">{pkg.id}</p>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{pkg.platform}</Badge></TableCell>
                  <TableCell className="text-sm text-gray-600 dark:text-gray-400">{pkg.adType}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-[#4880FF]/10 text-[#4880FF]">
                      {pkg.pricingModel}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold text-gray-900 dark:text-white">{pkg.baseRate}</TableCell>
                  <TableCell className="max-w-[200px]">
                    <span className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{pkg.metrics}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${statusStyle(pkg.status)}`}>
                      {pkg.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-gray-400">{pkg.lastUpdated}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-600">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[180px]">
                        <DropdownMenuItem onClick={() => handleView(pkg.name)}><Eye className="w-4 h-4 mr-2" />View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(pkg.name)}><Edit className="w-4 h-4 mr-2" />Edit Package</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(pkg.name)}><Copy className="w-4 h-4 mr-2" />Duplicate</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleToggle(pkg.name, pkg.status)}><Power className="w-4 h-4 mr-2" />{pkg.status === 'Active' ? 'Pause' : 'Activate'}</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(pkg.name)}><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {packages.length === 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 p-12 text-center shadow-sm">
          <PackageIcon className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No Packages Yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4 text-sm">Click &lsquo;Add Package &lsquo; to create your first campaign.</p>
          <Button onClick={onAddPackage} className="bg-[#dc2626] hover:bg-[#b91c1c] text-white">
            <Plus className="w-4 h-4 mr-2" /> Add New Package
          </Button>
        </div>
      )}
    </div>
  );
}
