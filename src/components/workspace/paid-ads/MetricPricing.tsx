import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Plus, Download, RefreshCw, Edit, Info } from 'lucide-react';
import { packages, parseMetricsFromPackages } from '@/types/packagesData';

export function MetricPricing() {
  const metricData = parseMetricsFromPackages(packages);

  const [likes,       setLikes]       = useState(500);
  const [comments,    setComments]    = useState(50);
  const [shares,      setShares]      = useState(25);
  const [views,       setViews]       = useState(1000);
  const [clicks,      setClicks]      = useState(100);
  const [installs,    setInstalls]    = useState(0);

  const calculateCost = (metric: string, quantity: number): number => {
    const info = metricData.find(m => m.metric.toLowerCase() === metric.toLowerCase());
    if (!info) return 0;
    const match = info.ratePerUnit.match(/₹(\d+)\/(\d+|[a-z]+)/i);
    if (!match) return 0;
    const cost = parseFloat(match[1]);
    const per  = match[2];
    return isNaN(parseFloat(per))
      ? cost * quantity
      : (cost / parseFloat(per)) * quantity;
  };

  const likeCost    = calculateCost('Likes',    likes);
  const commentCost = calculateCost('Comments', comments);
  const shareCost   = calculateCost('Shares',   shares);
  const viewCost    = calculateCost('Views',    views);
  const clickCost   = calculateCost('Clicks',   clicks);
  const installCost = calculateCost('Installs', installs);
  const subtotal    = likeCost + commentCost + shareCost + viewCost + clickCost + installCost;
  const gst         = subtotal * 0.18;
  const total       = subtotal + gst;

  const costRows = [
    { label: `Likes (${likes.toLocaleString()})`,    cost: likeCost,    show: likeCost > 0 },
    { label: `Comments (${comments})`,               cost: commentCost, show: commentCost > 0 },
    { label: `Shares (${shares})`,                   cost: shareCost,   show: shareCost > 0 },
    { label: `Views (${views.toLocaleString()})`,    cost: viewCost,    show: viewCost > 0 },
    { label: `Clicks (${clicks})`,                   cost: clickCost,   show: clickCost > 0 },
    { label: `Installs (${installs})`,               cost: installCost, show: installCost > 0 },
  ];

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Metric-Based Pricing</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Define engagement-based pricing models across platforms</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-gray-200 dark:border-gray-700">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
          <Button className="bg-[#4880FF] hover:bg-[#386fe5] text-white">
            <RefreshCw className="w-4 h-4 mr-2" /> Sync to Marketplace
          </Button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-[#4880FF]/5 dark:bg-[#4880FF]/10 border border-[#4880FF]/20 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#4880FF] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white">Auto-synced from Ad Packages</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            This table automatically displays all engagement metrics extracted from your active Ad Packages.
            When you create or update packages, the metrics will automatically appear here.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Metric Table */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 dark:text-white">Pricing Metrics</h3>
              <Button size="sm" variant="outline" className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400">
                <Plus className="w-4 h-4 mr-2" /> Add Metric
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50 dark:bg-gray-800/50">
                    <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Platform</TableHead>
                    <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Metric</TableHead>
                    <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Rate / Unit</TableHead>
                    <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Base Model</TableHead>
                    <TableHead className="font-semibold text-gray-700 dark:text-gray-300">In Packages</TableHead>
                    <TableHead className="text-right font-semibold text-gray-700 dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {metricData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-gray-400 dark:text-gray-500">
                        No metrics found. Add packages in the Ad Packages tab to see metrics here.
                      </TableCell>
                    </TableRow>
                  ) : metricData.map((metric, i) => (
                    <TableRow key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <TableCell><Badge variant="outline" className="text-xs">{metric.platform}</Badge></TableCell>
                      <TableCell className="font-medium text-gray-900 dark:text-white">{metric.metric}</TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-400 text-sm">{metric.ratePerUnit}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-[#4880FF]/10 text-[#4880FF]">
                          {metric.baseModel}
                        </span>
                      </TableCell>
                      <TableCell>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex items-center gap-2 cursor-help">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                                  {metric.packageCount} {metric.packageCount === 1 ? 'package' : 'packages'}
                                </span>
                                <Info className="w-3 h-3 text-gray-400" />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="max-w-xs">
                                <p className="text-xs mb-1 font-semibold">Used in:</p>
                                <ul className="text-xs space-y-1">
                                  {metric.packages.map((pkg, idx) => <li key={idx}>• {pkg}</li>)}
                                </ul>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        {/* Cost Simulator */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-5 sticky top-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Cost Simulator</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Preview total cost based on expected engagement</p>

            <div className="space-y-3">
              {[
                { label: 'Likes',    value: likes,    set: setLikes,    show: !!metricData.find(m => m.metric === 'Likes') },
                { label: 'Comments', value: comments, set: setComments, show: !!metricData.find(m => m.metric === 'Comments') },
                { label: 'Shares',   value: shares,   set: setShares,   show: !!metricData.find(m => m.metric === 'Shares') },
                { label: 'Views',    value: views,    set: setViews,    show: !!metricData.find(m => m.metric === 'Views') },
                { label: 'Clicks',   value: clicks,   set: setClicks,   show: !!metricData.find(m => m.metric === 'Clicks') },
                { label: 'Installs', value: installs, set: setInstalls, show: !!metricData.find(m => m.metric === 'Installs') },
              ].filter(f => f.show).map(f => (
                <div key={f.label}>
                  <Label className="text-xs text-gray-600 dark:text-gray-400 font-medium">{f.label}</Label>
                  <Input type="number" value={f.value} onChange={e => f.set(Number(e.target.value) || 0)} className="mt-1 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm" />
                </div>
              ))}

              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 mt-4 space-y-2">
                {costRows.filter(r => r.show).map(r => (
                  <div key={r.label} className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">{r.label}:</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{r.cost.toFixed(0)}</span>
                  </div>
                ))}

                {subtotal > 0 ? (
                  <>
                    <div className="border-t border-gray-100 dark:border-gray-800 pt-2 flex justify-between text-sm">
                      <span className="text-gray-700 dark:text-gray-300 font-medium">Subtotal:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">₹{subtotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>GST (18%):</span>
                      <span>₹{gst.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-gray-800 text-[#4880FF]">
                      <span className="font-semibold">Total Cost:</span>
                      <span className="text-xl font-bold">₹{total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-3">
                    Enter engagement metrics to calculate cost
                  </p>
                )}
              </div>

              <Button className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white mt-2" disabled={subtotal === 0}>
                Save Configuration
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
