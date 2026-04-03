// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/components/AdPackageCard.tsx
// ─────────────────────────────────────────────

'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Eye, Target, CheckCircle2, ArrowUpRight, Building2, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardTitle } from '@/components/ui/card';
import { AdPackage } from '@/types/ads';

interface AdPackageCardProps {
  package: AdPackage;
  onViewDetails: (pkg: AdPackage) => void;
  onCompare: (pkg: AdPackage) => void;
  isComparing: boolean;
  index?: number;
}

const PLATFORM_GRADIENTS: Record<string, string> = {
  Google:   'from-blue-500 to-blue-600',
  Apple:    'from-gray-700 to-gray-900',
  Meta:     'from-purple-500 via-pink-500 to-orange-400',
  YouTube:  'from-red-500 to-red-700',
  Display:  'from-green-500 to-emerald-600',
  Email:    'from-indigo-500 to-blue-600',
  WhatsApp: 'from-green-500 to-green-700',
  Mobile:   'from-orange-500 to-orange-600',
};

const PLATFORM_ICONS: Record<string, string> = {
  Google: 'G', Apple: '', Meta: 'f', YouTube: '▶',
  Display: '◼', Email: '✉', WhatsApp: '💬', Mobile: '📱',
};

const PRICING_LABEL: Record<string, string> = {
  Fixed: 'fix', CPC: 'click', CPM: '1k impr',
  CPI: 'install', CPA: 'action', CPE: 'engage', CPV: 'view',
};

export function AdPackageCard({ package: pkg, onViewDetails, onCompare, isComparing, index = 0 }: AdPackageCardProps) {
  const gradient = PLATFORM_GRADIENTS[pkg.platform] || 'from-gray-500 to-gray-600';
  const icon = PLATFORM_ICONS[pkg.platform] || pkg.platform.substring(0, 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card
        onClick={() => onViewDetails(pkg)}
        className="group flex flex-col h-full hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 border-gray-200 dark:border-gray-800 relative overflow-hidden bg-white dark:bg-gray-900 cursor-pointer rounded-xl"
      >
        {/* ── Gradient Header ── */}
        <div className={`relative h-48 w-full overflow-hidden bg-gradient-to-br ${gradient}`}>
          {/* Subtle pattern */}
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

          {/* Badges */}
          {pkg.badges && pkg.badges.length > 0 && (
            <div className="absolute top-3 left-3 flex gap-1.5">
              {pkg.badges.slice(0, 2).map(badge => (
                <span key={badge} className="px-2 py-0.5 text-[10px] font-semibold bg-white/20 backdrop-blur-md text-white rounded-full border border-white/30">
                  {badge}
                </span>
              ))}
            </div>
          )}

          {/* Offer badge */}
          {pkg.offer && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-[#E63946]/90 text-white text-[10px] border-0 shadow-none">🎉 Offer</Badge>
            </div>
          )}

          {/* Platform icon */}
          <div className="absolute bottom-3 right-3 w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white font-bold text-sm">
            {icon}
          </div>
        </div>

        {/* ── Content ── */}
        <CardContent className="flex-1 p-4 space-y-3 bg-white dark:bg-gray-900">
          {/* Agency + platform */}
          <div className="flex flex-col gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                <Building2 className="w-3.5 h-3.5" />
                <span className="text-xs font-medium truncate max-w-[120px]">{pkg.agency}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="gap-1 pl-1 pr-2 py-0.5 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-normal">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold text-white bg-gradient-to-br ${gradient}`}>
                  {icon}
                </span>
                {pkg.platform}
              </Badge>
              <div className="text-right">
                <p className="text-[10px] text-gray-400 uppercase tracking-wide font-medium">Ads start from</p>
                <div className="flex items-baseline justify-end gap-1">
                  <span className="text-lg font-bold text-[#0E1116] dark:text-white">₹{pkg.baseRate.toLocaleString()}</span>
                  <span className="text-[10px] text-gray-500">/{PRICING_LABEL[pkg.pricingModel] || pkg.pricingModel}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="pt-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B2FE0] mb-1">{pkg.adType}</div>
            <CardTitle className="text-base font-bold text-[#0E1116] dark:text-white leading-tight group-hover:text-[#6B2FE0] transition-colors line-clamp-2">
              {pkg.title}
            </CardTitle>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">{pkg.description}</p>
          </div>

          {/* Badges */}
          {pkg.badges && pkg.badges.length > 0 && (
            <div className="flex gap-1.5 flex-wrap">
              {pkg.badges.slice(0, 3).map((badge, i) => (
                <Badge key={i} variant="outline" className="text-[10px] border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800">
                  {badge}
                </Badge>
              ))}
            </div>
          )}

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-2">
            {pkg.metrics.slice(0, 2).map((metric, i) => (
              <div key={i} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 p-2 rounded-lg border border-gray-100 dark:border-gray-700">
                <div className="w-1.5 h-1.5 rounded-full bg-[#6B2FE0]" />
                <div className="min-w-0">
                  <p className="text-[10px] text-gray-500 uppercase">{metric.name}</p>
                  <p className="text-sm font-semibold text-[#0E1116] dark:text-white leading-none">{metric.value.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>

        {/* ── Footer ── */}
        <CardFooter className="p-4 pt-0 grid grid-cols-2 gap-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 mt-auto">
          <div className="col-span-2 pt-3 flex items-center justify-between text-xs text-gray-400 mb-2">
            <div className="flex items-center gap-1">
              <Eye className="w-3 h-3" /><span>{pkg.regions[0]}</span>
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{pkg.durationOptions[0]}–{pkg.durationOptions[pkg.durationOptions.length - 1]} Days</span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full border-gray-200 dark:border-gray-700 text-gray-600 hover:text-[#6B2FE0] hover:border-[#6B2FE0] hover:bg-[#6B2FE0]/5 transition-all"
            onClick={e => { e.stopPropagation(); onCompare(pkg); }}
          >
            {isComparing ? (
              <><CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />Added</>
            ) : (
              <><Target className="w-3.5 h-3.5 mr-1.5" />Compare</>
            )}
          </Button>
          <Button
            size="sm"
            className="w-full bg-[#0E1116] hover:bg-[#0E1116]/90 dark:bg-[#6B2FE0] dark:hover:bg-[#6B2FE0]/90 text-white shadow-md hover:shadow-lg transition-all group/btn"
            onClick={e => { e.stopPropagation(); onViewDetails(pkg); }}
          >
            Details
            <ArrowUpRight className="w-3.5 h-3.5 ml-1.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
