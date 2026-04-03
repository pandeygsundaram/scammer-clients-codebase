// ─────────────────────────────────────────────────────────
// Shared data: Ad Packages
// ─────────────────────────────────────────────────────────

export const packages = [
  {
    id: 'PKG-001',
    name: 'YouTube In-Stream Video',
    platform: 'YouTube',
    adType: 'In-Stream Video',
    pricingModel: 'CPV + Engagement',
    baseRate: '₹500/day',
    metrics: 'Views (₹0.05/view), Likes (₹1/like), Comments (₹3/comment), Subscribers (₹12/sub)',
    status: 'Active',
    lastUpdated: '2 hours ago',
  },
  {
    id: 'PKG-002',
    name: 'Instagram Story Placement',
    platform: 'Meta',
    adType: 'Story',
    pricingModel: 'CPM + Engagement',
    baseRate: '₹350/day',
    metrics: 'Views (₹0.04/view), Likes (₹0.8/like), Shares (₹2/share)',
    status: 'Active',
    lastUpdated: '5 hours ago',
  },
  {
    id: 'PKG-003',
    name: 'Google Display Banner',
    platform: 'Google',
    adType: 'Display Banner',
    pricingModel: 'CPM + CPC',
    baseRate: '₹200/day',
    metrics: 'Impressions (₹0.03/1000), Clicks (₹5/click)',
    status: 'Active',
    lastUpdated: '1 day ago',
  },
  {
    id: 'PKG-004',
    name: 'Facebook Feed Video',
    platform: 'Meta',
    adType: 'Feed Post',
    pricingModel: 'CPV + Engagement',
    baseRate: '₹800/day',
    metrics: 'Views (₹0.06/view), Likes (₹1.2/like), Comments (₹3.5/comment), Shares (₹2.5/share)',
    status: 'Draft',
    lastUpdated: '3 days ago',
  },
  {
    id: 'PKG-005',
    name: 'YouTube Shorts Ad',
    platform: 'YouTube',
    adType: 'Shorts',
    pricingModel: 'CPV + Engagement',
    baseRate: '₹400/day',
    metrics: 'Views (₹0.04/view), Likes (₹0.9/like), Subscribers (₹12/sub)',
    status: 'Active',
    lastUpdated: '12 hours ago',
  },
  {
    id: 'PKG-006',
    name: 'Apple Search Ads',
    platform: 'Apple',
    adType: 'Search Result',
    pricingModel: 'CPC + CPI',
    baseRate: '₹600/day',
    metrics: 'Clicks (₹6/click), Installs (₹20/install)',
    status: 'Paused',
    lastUpdated: '1 week ago',
  },
];

// ─────────────────────────────────────────────────────────
// Helper: extract metric rows from packages for MetricPricing
// ─────────────────────────────────────────────────────────

export interface MetricRow {
  platform:     string;
  metric:       string;
  ratePerUnit:  string;
  baseModel:    string;
  packageCount: number;
  packages:     string[];
}

export function parseMetricsFromPackages(pkgs: typeof packages): MetricRow[] {
  const map: Record<string, MetricRow> = {};

  pkgs.forEach(pkg => {
    // Split "Views (₹0.05/view), Likes (₹1/like)" → individual metric strings
    const parts = pkg.metrics.split(/,\s*/);

    parts.forEach(part => {
      // Match:  "Views (₹0.05/view)"  or  "Impressions (₹0.03/1000)"
      const match = part.trim().match(/^(.+?)\s*\(₹([\d.]+)\/(.+?)\)$/);
      if (!match) return;

      const metricName = match[1].trim();
      const rate       = match[2];
      const unit       = match[3];

      const key = `${pkg.platform}-${metricName}`;

      if (!map[key]) {
        map[key] = {
          platform:     pkg.platform,
          metric:       metricName,
          ratePerUnit:  `₹${rate}/${unit}`,
          baseModel:    pkg.pricingModel,
          packageCount: 0,
          packages:     [],
        };
      }

      map[key].packageCount += 1;
      map[key].packages.push(pkg.name);
    });
  });

  return Object.values(map);
}
