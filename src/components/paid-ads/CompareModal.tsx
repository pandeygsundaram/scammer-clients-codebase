// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/components/CompareModal.tsx
// ─────────────────────────────────────────────

'use client';

import { ShoppingCart, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AdPackage } from '@/types/ads';
import { toast } from 'sonner';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages: AdPackage[];
  onAddToCart: (pkg: AdPackage) => void;
}

export function CompareModal({ isOpen, onClose, packages, onAddToCart }: CompareModalProps) {
  const handleAddToCart = (pkg: AdPackage) => {
    onAddToCart(pkg);
    toast.success('Added to cart', { description: pkg.title });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-[#0E1116]">
            Compare Ad Packages ({packages.length})
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-48 text-xs font-semibold text-gray-500 uppercase tracking-wide">Feature</TableHead>
                {packages.map(pkg => (
                  <TableHead key={pkg.id} className="min-w-[200px]">
                    <div className="space-y-1.5">
                      <Badge className="bg-[#6B2FE0] hover:bg-[#6B2FE0] text-white text-[10px]">{pkg.platform}</Badge>
                      <p className="text-sm font-semibold text-[#0E1116]">{pkg.title}</p>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Platform */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Platform</TableCell>
                {packages.map(pkg => <TableCell key={pkg.id} className="text-sm">{pkg.platform}</TableCell>)}
              </TableRow>

              {/* Ad Type */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Ad Type</TableCell>
                {packages.map(pkg => <TableCell key={pkg.id} className="text-sm">{pkg.adType}</TableCell>)}
              </TableRow>

              {/* Pricing Model */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Pricing Model</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id}>
                    <Badge variant="secondary" className="text-xs">{pkg.pricingModel}</Badge>
                  </TableCell>
                ))}
              </TableRow>

              {/* Base Rate */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Base Rate</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id} className="text-sm font-semibold text-[#E63946]">
                    ₹{pkg.baseRate.toLocaleString()}
                  </TableCell>
                ))}
              </TableRow>

              {/* Metrics */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Metrics Supported</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id}>
                    <div className="space-y-1">
                      {pkg.metrics.map((m, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
                          <span className="text-xs">{m.name}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                ))}
              </TableRow>

              {/* Est Cost per 1K */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Est. Cost per 1K</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id} className="text-sm">
                    ₹{(pkg.pricingModel === 'CPM' ? pkg.baseRate : pkg.baseRate * 1000).toLocaleString()}
                  </TableCell>
                ))}
              </TableRow>

              {/* Duration */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Duration</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id} className="text-sm">{pkg.durationOptions.join(', ')} days</TableCell>
                ))}
              </TableRow>

              {/* Regions */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Regions</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id}>
                    <div className="flex flex-wrap gap-1">
                      {pkg.regions.slice(0, 3).map(r => (
                        <Badge key={r} variant="outline" className="text-xs">{r}</Badge>
                      ))}
                    </div>
                  </TableCell>
                ))}
              </TableRow>

              {/* Offer */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Offer</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id}>
                    {pkg.offer
                      ? <Badge className="bg-green-600 text-white text-xs">{pkg.offer}</Badge>
                      : <span className="text-gray-400 text-sm">—</span>
                    }
                  </TableCell>
                ))}
              </TableRow>

              {/* Agency */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Agency</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id} className="text-sm text-gray-600">{pkg.agency}</TableCell>
                ))}
              </TableRow>

              {/* Actions */}
              <TableRow>
                <TableCell className="text-xs text-gray-500 font-medium">Actions</TableCell>
                {packages.map(pkg => (
                  <TableCell key={pkg.id}>
                    <Button
                      size="sm"
                      className="w-full bg-[#6B2FE0] hover:bg-[#6B2FE0]/90 gap-1.5 text-white"
                      onClick={() => handleAddToCart(pkg)}
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Add to Cart
                    </Button>
                  </TableCell>
                ))}
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
