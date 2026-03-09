import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import {
  Upload, Info, CheckCircle2, Eye, ThumbsUp, MessageCircle,
  Share2, MousePointer, Download, Plus, Trash2, UserPlus,
  ChevronDown, ChevronUp, Sparkles,
} from 'lucide-react';

interface CreateIndividualAdProps {
  onSuccess: () => void;
}

type Discount = { from: string; to: string; price: string };

function useMetricState(defaultPrice: string, defaultEnabled = false) {
  const [enabled,   setEnabled]   = useState(defaultEnabled);
  const [price,     setPrice]     = useState(defaultPrice);
  const [minOrder,  setMinOrder]  = useState('');
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  return { enabled, setEnabled, price, setPrice, minOrder, setMinOrder, discounts, setDiscounts };
}

export function CreateIndividualAd({ onSuccess }: CreateIndividualAdProps) {
  const [activeTab,       setActiveTab]       = useState<'basic' | 'pricing' | 'targeting'>('basic');
  const [adCategory,      setAdCategory]      = useState('');
  const [platform,        setPlatform]        = useState('');
  const [adFormat,        setAdFormat]        = useState('');
  const [gstEnabled,      setGstEnabled]      = useState(true);
  const [gstRate,         setGstRate]         = useState('18');
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [smartBundling,   setSmartBundling]   = useState(true);
  const [bundlingMsg,     setBundlingMsg]     = useState('Order more, pay less! PLUS: Get FREE complementary metrics with your order!');
  const [bundlingRules,   setBundlingRules]   = useState([
    { primaryMetric: 'shares', freeMetrics: [{ metric: 'likes', ratio: '10000:20000' }, { metric: 'comments', ratio: '10000:5000' }] },
  ]);
  const [geoRegions, setGeoRegions] = useState([
    { id: 'intl',  label: 'International', desc: 'Global audience',    percentage: '25' },
    { id: 'natl',  label: 'National',      desc: 'Country-wide',       percentage: '0' },
    { id: 'state', label: 'State',         desc: 'State targeting',    percentage: '10' },
    { id: 'city',  label: 'City',          desc: 'City-level targeting', percentage: '15' },
  ]);

  const views       = useMetricState('0.05', true);
  const likes       = useMetricState('1', true);
  const comments    = useMetricState('3');
  const shares      = useMetricState('2.5');
  const subscribers = useMetricState('15');
  const impressions = useMetricState('0.03');
  const clicks      = useMetricState('5');
  const conversions = useMetricState('25');
  const installs    = useMetricState('50');
  const opens       = useMetricState('0.5');

  const allMetrics = [
    { ...views,       id: 'views',       icon: Eye,           label: 'Views (Video)',          placeholder: '0.05', step: '0.01' },
    { ...likes,       id: 'likes',       icon: ThumbsUp,      label: 'Likes / Reactions',      placeholder: '1',    step: '0.1' },
    { ...comments,    id: 'comments',    icon: MessageCircle, label: 'Comments',               placeholder: '3',    step: '0.1' },
    { ...shares,      id: 'shares',      icon: Share2,        label: 'Shares',                 placeholder: '2.5',  step: '0.1' },
    { ...subscribers, id: 'subscribers', icon: UserPlus,      label: 'Subscribers / Followers',placeholder: '15',   step: '1' },
    { ...impressions, id: 'impressions', icon: Eye,           label: 'Impressions',            placeholder: '0.03', step: '0.01' },
    { ...clicks,      id: 'clicks',      icon: MousePointer,  label: 'Clicks',                 placeholder: '5',    step: '0.1' },
    { ...conversions, id: 'conversions', icon: Download,      label: 'Conversions',            placeholder: '25',   step: '1' },
    { ...installs,    id: 'installs',    icon: Download,      label: 'App Installs',           placeholder: '50',   step: '1' },
    { ...opens,       id: 'opens',       icon: Eye,           label: 'Email Opens',            placeholder: '0.5',  step: '0.1' },
  ];

  const getPlatforms = () => {
    switch (adCategory) {
      case 'search':       return [{ value: 'google', label: 'Google Ads' }, { value: 'apple', label: 'Apple Search Ads' }, { value: 'bing', label: 'Bing Ads' }];
      case 'social':       return [{ value: 'meta', label: 'Meta (Instagram, Facebook, Threads)' }, { value: 'linkedin', label: 'LinkedIn' }, { value: 'twitter', label: 'Twitter / X' }, { value: 'youtube', label: 'YouTube' }, { value: 'tiktok', label: 'TikTok' }];
      case 'display':      return [{ value: 'google-display', label: 'Google Display Network' }, { value: 'programmatic', label: 'Programmatic Display' }, { value: 'banner', label: 'Banner Ads Network' }];
      case 'miscellaneous':return [{ value: 'email', label: 'Email Marketing' }, { value: 'whatsapp', label: 'WhatsApp Marketing' }, { value: 'sms', label: 'SMS Marketing' }, { value: 'mobile-app', label: 'Mobile App Ads' }];
      default: return [];
    }
  };

  const getAdFormats = () => {
    switch (platform) {
      case 'google':         return [{ value: 'text-ad', label: 'Text Ad' }, { value: 'responsive-search', label: 'Responsive Search Ad' }, { value: 'dynamic-search', label: 'Dynamic Search Ad' }];
      case 'apple':          return [{ value: 'search-results', label: 'Search Results' }, { value: 'search-tab', label: 'Search Tab' }];
      case 'meta':           return [{ value: 'feed-post', label: 'Feed Post' }, { value: 'story', label: 'Story' }, { value: 'reel', label: 'Reel' }, { value: 'carousel', label: 'Carousel Ad' }];
      case 'youtube':        return [{ value: 'in-stream', label: 'In-Stream' }, { value: 'shorts', label: 'YouTube Shorts' }];
      case 'linkedin':       return [{ value: 'sponsored-content', label: 'Sponsored Content' }, { value: 'message-ad', label: 'Message Ad' }];
      case 'tiktok':         return [{ value: 'in-feed', label: 'In-Feed Video' }, { value: 'top-view', label: 'TopView' }];
      case 'google-display': return [{ value: 'responsive-display', label: 'Responsive Display Ad' }, { value: 'image-ad', label: 'Image Ad' }];
      case 'email':          return [{ value: 'newsletter', label: 'Newsletter Sponsorship' }, { value: 'dedicated-blast', label: 'Dedicated Email Blast' }];
      case 'mobile-app':     return [{ value: 'banner', label: 'In-App Banner' }, { value: 'interstitial', label: 'Interstitial Ad' }, { value: 'rewarded', label: 'Rewarded Video' }];
      default: return [];
    }
  };

  const calculateEstimate = () => {
    const costs = [
      views.enabled       ? 5000  * parseFloat(views.price       || '0') : 0,
      likes.enabled       ? 500   * parseFloat(likes.price       || '0') : 0,
      comments.enabled    ? 100   * parseFloat(comments.price    || '0') : 0,
      shares.enabled      ? 50    * parseFloat(shares.price      || '0') : 0,
      subscribers.enabled ? 50    * parseFloat(subscribers.price || '0') : 0,
      clicks.enabled      ? 200   * parseFloat(clicks.price      || '0') : 0,
      conversions.enabled ? 20    * parseFloat(conversions.price || '0') : 0,
      installs.enabled    ? 10    * parseFloat(installs.price    || '0') : 0,
      impressions.enabled ? 10000 * parseFloat(impressions.price || '0') : 0,
      opens.enabled       ? 1000  * parseFloat(opens.price       || '0') : 0,
    ];
    const sub = costs.reduce((a, b) => a + b, 0);
    const gst = gstEnabled ? sub * (parseFloat(gstRate) / 100) : 0;
    return sub + gst;
  };

  const handlePublish = () => {
    toast.success('Ad Published Successfully!', { description: 'Your individual ad is now live on the marketplace' });
    onSuccess();
  };

  const TABS = [
    { value: 'basic',     label: '1. Ad Details' },
    { value: 'pricing',   label: '2. Pricing' },
    { value: 'targeting', label: '3. Targeting' },
  ] as const;

  /* ── Metric Card ── */
  const MetricCard = ({ m }: { m: typeof allMetrics[0] }) => {
    const Icon = m.icon;
    return (
      <div className={`p-4 rounded-xl border transition-colors ${m.enabled ? 'border-[#4880FF] bg-[#4880FF]/5 dark:bg-[#4880FF]/10' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'}`}>
        <div className="flex items-start gap-3">
          <Switch checked={m.enabled} onCheckedChange={m.setEnabled} className="mt-1 data-[state=checked]:bg-[#4880FF]" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-4 h-4 text-[#4880FF]" />
              <Label className="font-medium text-gray-900 dark:text-white text-sm">{m.label}</Label>
            </div>
            {m.enabled && (
              <div className="space-y-3 mt-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <Label className="text-xs text-gray-500 dark:text-gray-400">Base Price (₹)</Label>
                      <span className="text-xs font-semibold text-[#4880FF]">₹{m.price || '0'} / unit</span>
                    </div>
                    <Input type="number" step={m.step} placeholder={m.placeholder} value={m.price} onChange={e => m.setPrice(e.target.value)} className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Min. Order (Units)</Label>
                    <Input type="number" placeholder="e.g. 1000" value={m.minOrder} onChange={e => m.setMinOrder(e.target.value)} className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm" />
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Volume Discounts</Label>
                    <Button type="button" size="sm" variant="outline" className="h-6 text-xs border-[#4880FF] text-[#4880FF] hover:bg-[#4880FF]/10" onClick={() => m.setDiscounts([...m.discounts, { from: '', to: '', price: '' }])}>
                      <Plus className="w-3 h-3 mr-1" /> Add Tier
                    </Button>
                  </div>
                  {m.discounts.length === 0 ? (
                    <p className="text-xs text-gray-400 py-1">No volume discounts set</p>
                  ) : m.discounts.map((d, i) => (
                    <div key={i} className="flex items-center gap-2 mt-1.5">
                      <Input placeholder="From" className="h-7 text-xs flex-1 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600" value={d.from} onChange={e => { const nd = [...m.discounts]; nd[i].from = e.target.value; m.setDiscounts(nd); }} />
                      <span className="text-gray-400 text-xs">–</span>
                      <Input placeholder="To" className="h-7 text-xs flex-1 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600" value={d.to} onChange={e => { const nd = [...m.discounts]; nd[i].to = e.target.value; m.setDiscounts(nd); }} />
                      <span className="text-xs text-gray-400">: ₹</span>
                      <Input placeholder={m.placeholder} className="h-7 text-xs w-14 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600" value={d.price} onChange={e => { const nd = [...m.discounts]; nd[i].price = e.target.value; m.setDiscounts(nd); }} />
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => m.setDiscounts(m.discounts.filter((_, j) => j !== i))}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 lg:space-y-6">
      <div>
        <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Create Individual Ad</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Set up a single ad placement with custom engagement pricing</p>
      </div>

      {/* Tab Bar */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm">
        <div className="flex p-1 gap-1">
          {TABS.map(t => (
            <button
              key={t.value}
              onClick={() => setActiveTab(t.value)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                activeTab === t.value
                  ? 'bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Preview Toggle */}
      <div className="lg:hidden">
        <Button variant="outline" className="w-full border-gray-200 dark:border-gray-700" onClick={() => setPreviewExpanded(!previewExpanded)}>
          <Sparkles className="w-4 h-4 mr-2 text-[#4880FF]" />
          {previewExpanded ? 'Hide' : 'Show'} Live Preview
          {previewExpanded ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
        </Button>
        {previewExpanded && (
          <div className="mt-3 bg-white dark:bg-gray-900 rounded-xl border-2 border-[#4880FF] p-4 max-h-[60vh] overflow-y-auto">
            <PreviewPanel metrics={allMetrics} estimate={calculateEstimate()} gstEnabled={gstEnabled} adCategory={adCategory} platform={platform} adFormat={adFormat} bundlingRules={bundlingRules} smartBundling={smartBundling} bundlingMsg={bundlingMsg} getPlatforms={getPlatforms} getAdFormats={getAdFormats} />
          </div>
        )}
      </div>

      {/* 2-col layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* Form */}
        <div className="space-y-4">

          {/* ── BASIC TAB ── */}
          {activeTab === 'basic' && (
            <>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-5 space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  {/* Category */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Ad Category *</Label>
                    <Select value={adCategory} onValueChange={v => { setAdCategory(v); setPlatform(''); setAdFormat(''); }}>
                      <SelectTrigger className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="search">Search Ads</SelectItem>
                        <SelectItem value="social">Social Media & Video Ads</SelectItem>
                        <SelectItem value="display">Display Ads</SelectItem>
                        <SelectItem value="miscellaneous">Miscellaneous</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Platform */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Platform *</Label>
                    <Select value={platform} onValueChange={v => { setPlatform(v); setAdFormat(''); }} disabled={!adCategory}>
                      <SelectTrigger className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 disabled:opacity-50">
                        <SelectValue placeholder="Select platform" />
                      </SelectTrigger>
                      <SelectContent>
                        {getPlatforms().map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Format */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Ad Format *</Label>
                    <Select value={adFormat} onValueChange={setAdFormat} disabled={!platform}>
                      <SelectTrigger className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 disabled:opacity-50">
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAdFormats().map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Ad Name *</Label>
                  <Input placeholder="e.g., Google Search Ad - Premium Placement" className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700" />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Description</Label>
                  <Textarea placeholder="Brief description of this ad placement..." rows={3} className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 resize-none" />
                </div>

                {/* Upload */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Upload Ad Creative *</Label>
                  <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <div className="flex flex-col items-center">
                      <div className="relative mb-3">
                        <Upload className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#4880FF] text-[10px] font-bold text-white">5</span>
                      </div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Click to upload or drag and drop</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Upload up to 5 images/videos</p>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">MP4, MOV, PNG, JPG (max 50MB each)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => setActiveTab('pricing')} className="bg-[#4880FF] hover:bg-[#386fe5] text-white">
                  Next: Pricing →
                </Button>
              </div>
            </>
          )}

          {/* ── PRICING TAB ── */}
          {activeTab === 'pricing' && (
            <>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-5 space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Engagement Metric Pricing</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Enable metrics and set cost per unit with optional volume discounts</p>
                </div>
                <div className="space-y-3">
                  {allMetrics.map(m => <MetricCard key={m.id} m={m} />)}
                </div>

                {/* GST */}
                <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                  <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Label className="text-sm font-semibold text-gray-900 dark:text-white">Include GST</Label>
                          {gstEnabled && <span className="text-[10px] font-bold text-[#4880FF] bg-[#4880FF]/10 px-1.5 py-0.5 rounded-full">{gstRate}%</span>}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Apply Goods & Services Tax</p>
                      </div>
                      <Switch checked={gstEnabled} onCheckedChange={setGstEnabled} className="data-[state=checked]:bg-[#4880FF]" />
                    </div>
                    {gstEnabled && (
                      <div className="grid grid-cols-4 gap-2">
                        {['0', '5', '18', '40'].map(rate => (
                          <button key={rate} type="button" onClick={() => setGstRate(rate)} className={`py-1.5 rounded-lg text-xs font-bold transition-all border-2 ${gstRate === rate ? 'bg-white dark:bg-gray-700 border-[#4880FF] text-[#4880FF] shadow-sm' : 'bg-white dark:bg-gray-700 border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300'}`}>
                            {rate}%
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Smart Bundling */}
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-green-200 dark:border-green-800 shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-400" />
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-3">
                      <div className="p-2 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">Smart FREE Bundling</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Automatically include complementary metrics to incentivize larger orders</p>
                      </div>
                    </div>
                    <Switch checked={smartBundling} onCheckedChange={setSmartBundling} className="data-[state=checked]:bg-green-600" />
                  </div>

                  {smartBundling && (
                    <div className="space-y-4">
                      <Alert className="bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-800">
                        <Info className="h-4 w-4 text-green-600" />
                        <AlertDescription className="ml-2 text-xs text-green-800 dark:text-green-300">
                          <strong>How it works:</strong> When producers order a specific quantity of a primary metric, they automatically receive FREE complementary metrics. This encourages higher volume purchases.
                        </AlertDescription>
                      </Alert>

                      {bundlingRules.map((rule, i) => (
                        <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">If they buy (Primary)</Label>
                            <Button type="button" size="icon" variant="ghost" className="h-7 w-7 text-gray-400 hover:text-red-500" onClick={() => setBundlingRules(bundlingRules.filter((_, j) => j !== i))}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                          <Select value={rule.primaryMetric} onValueChange={v => { const nr = [...bundlingRules]; nr[i].primaryMetric = v; setBundlingRules(nr); }}>
                            <SelectTrigger className="bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-sm">
                              <SelectValue placeholder="Select primary metric..." />
                            </SelectTrigger>
                            <SelectContent>
                              {['views','likes','impressions','clicks','comments','shares','subscribers','conversions','installs','opens'].map(v => (
                                <SelectItem key={v} value={v} className="capitalize">{v}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <div className="bg-green-50/50 dark:bg-green-900/10 rounded-lg p-3 border border-green-100 dark:border-green-800 space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs font-semibold text-green-700 dark:text-green-400 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> Then they get (Free Bonus)
                              </Label>
                              <Button type="button" size="sm" variant="ghost" className="h-6 text-[10px] text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 px-2" onClick={() => { const nr = [...bundlingRules]; nr[i].freeMetrics.push({ metric: '', ratio: '' }); setBundlingRules(nr); }}>
                                <Plus className="w-3 h-3 mr-1" /> Add Bonus
                              </Button>
                            </div>
                            {rule.freeMetrics.map((fm, fi) => (
                              <div key={fi} className="flex items-center gap-2">
                                <Select value={fm.metric} onValueChange={v => { const nr = [...bundlingRules]; nr[i].freeMetrics[fi].metric = v; setBundlingRules(nr); }}>
                                  <SelectTrigger className="h-8 text-xs flex-1 bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600">
                                    <SelectValue placeholder="Metric" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {['comments','shares','likes','saves','profile-visits','views','clicks','impressions'].map(v => (
                                      <SelectItem key={v} value={v} className="capitalize">{v}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <Input placeholder="1000:50" className="h-8 text-xs flex-1 bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 font-mono" value={fm.ratio} onChange={e => { const nr = [...bundlingRules]; nr[i].freeMetrics[fi].ratio = e.target.value; setBundlingRules(nr); }} />
                                <Button type="button" size="icon" variant="ghost" className="h-8 w-8 text-gray-400 hover:text-red-500" onClick={() => { const nr = [...bundlingRules]; nr[i].freeMetrics = nr[i].freeMetrics.filter((_, j) => j !== fi); setBundlingRules(nr); }}>
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            ))}
                          </div>

                          {/* Preview footer */}
                          <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/10 dark:to-green-900/10 rounded-lg p-3 text-xs text-emerald-800 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800">
                            <div className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                              <div>
                                <strong className="block mb-1">Live Preview</strong>
                                <span className="opacity-90">When purchasing <strong className="capitalize">{rule.primaryMetric || '...'}</strong>, customer gets:</span>
                                <ul className="mt-1 space-y-0.5 ml-1">
                                  {rule.freeMetrics.map((fm, fi) => {
                                    const parts = fm.ratio.split(':');
                                    return (
                                      <li key={fi} className="flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                                        <span><strong>{parts[1] || '?'}</strong> {fm.metric || '...'} FREE per <strong>{parts[0] || '?'}</strong> units</span>
                                      </li>
                                    );
                                  })}
                                  {rule.freeMetrics.length === 0 && <li className="opacity-50 italic">Configure metrics to see preview</li>}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      <Button type="button" variant="outline" className="w-full border-dashed border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-green-300 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20" onClick={() => setBundlingRules([...bundlingRules, { primaryMetric: '', freeMetrics: [{ metric: '', ratio: '' }] }])}>
                        <Plus className="w-4 h-4 mr-2" /> Add Rule
                      </Button>

                      <div>
                        <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">Marketplace Badge Text</Label>
                        <div className="relative">
                          <Textarea placeholder="e.g. Order 1000+ to get FREE bonuses!" rows={2} value={bundlingMsg} onChange={e => setBundlingMsg(e.target.value)} className="text-xs resize-none bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 pr-8" />
                          <Sparkles className="w-3 h-3 text-gray-400 absolute right-3 bottom-3" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between gap-3">
                <Button variant="outline" onClick={() => setActiveTab('basic')} className="border-gray-200 dark:border-gray-700">← Back</Button>
                <Button onClick={() => setActiveTab('targeting')} className="bg-[#4880FF] hover:bg-[#386fe5] text-white">Next: Targeting →</Button>
              </div>
            </>
          )}

          {/* ── TARGETING TAB ── */}
          {activeTab === 'targeting' && (
            <>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Geographic Price Adjustments</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Set percentage markups for different geographic regions</p>
                  </div>
                  <Button type="button" variant="outline" size="sm" className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400" onClick={() => setGeoRegions([...geoRegions, { id: Math.random().toString(36).slice(2), label: '', desc: '', percentage: '' }])}>
                    <Plus className="w-3 h-3 mr-1" /> Add Region
                  </Button>
                </div>

                <Alert className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800 py-2.5">
                  <Info className="h-4 w-4 text-[#4880FF]" />
                  <AlertDescription className="text-xs text-blue-700 dark:text-blue-300 ml-2">
                    <strong>Note:</strong> Select the target region and define a percentage markup above your base engagement price.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  {geoRegions.map((region, i) => (
                    <div key={region.id} className="flex flex-col sm:flex-row sm:items-start gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                      <div className="flex-1 space-y-2">
                        <Select value={region.label} onValueChange={v => { const nr = [...geoRegions]; nr[i].label = v; setGeoRegions(nr); }}>
                          <SelectTrigger className="h-8 text-sm bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 font-medium">
                            <SelectValue placeholder="Select Scope" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="International">International</SelectItem>
                            <SelectItem value="All India">All India</SelectItem>
                            <SelectItem value="State">State</SelectItem>
                            <SelectItem value="Local">Local</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input placeholder="Description (Optional)" className="h-7 text-xs bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500" value={region.desc} onChange={e => { const nr = [...geoRegions]; nr[i].desc = e.target.value; setGeoRegions(nr); }} />
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Base +</span>
                        <div className="w-20 relative">
                          <Input type="number" placeholder="0" className="h-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 pr-6 text-right text-sm" value={region.percentage} onChange={e => { const nr = [...geoRegions]; nr[i].percentage = e.target.value; setGeoRegions(nr); }} />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">%</span>
                        </div>
                        <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => setGeoRegions(geoRegions.filter((_, j) => j !== i))}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between gap-3">
                <Button variant="outline" onClick={() => setActiveTab('pricing')} className="border-gray-200 dark:border-gray-700">← Back</Button>
                <Button onClick={handlePublish} className="bg-[#4880FF] hover:bg-[#386fe5] text-white min-w-[140px]">
                  <CheckCircle2 className="w-4 h-4 mr-2" /> Publish Ad
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Sticky Preview – Desktop only */}
        <div className="hidden lg:block">
          <div className="sticky top-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border-2 border-[#4880FF] shadow-sm p-4 max-h-[calc(100vh-120px)] overflow-y-auto">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-800 mb-4">
                <Sparkles className="w-5 h-5 text-[#4880FF]" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Live Preview</h3>
              </div>
              <PreviewPanel
                metrics={allMetrics}
                estimate={calculateEstimate()}
                gstEnabled={gstEnabled}
                adCategory={adCategory}
                platform={platform}
                adFormat={adFormat}
                bundlingRules={bundlingRules}
                smartBundling={smartBundling}
                bundlingMsg={bundlingMsg}
                getPlatforms={getPlatforms}
                getAdFormats={getAdFormats}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Shared Preview Panel ── */
interface PreviewPanelProps {
  metrics: any[];
  estimate: number;
  gstEnabled: boolean;
  adCategory: string;
  platform: string;
  adFormat: string;
  bundlingRules: any[];
  smartBundling: boolean;
  bundlingMsg: string;
  getPlatforms: () => { value: string; label: string }[];
  getAdFormats:  () => { value: string; label: string }[];
}

function PreviewPanel({ metrics, estimate, gstEnabled, adCategory, platform, adFormat, bundlingRules, smartBundling, bundlingMsg, getPlatforms, getAdFormats }: PreviewPanelProps) {
  const platformLabel = getPlatforms().find(p => p.value === platform)?.label || platform;
  const formatLabel   = getAdFormats().find(f => f.value === adFormat)?.label  || adFormat;
  const enabledMetrics = metrics.filter(m => m.enabled);

  return (
    <div className="space-y-4 text-sm">
      {/* Ad Details */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-4 rounded bg-[#4880FF]" />
          <Label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Ad Details</Label>
        </div>
        <div className="pl-3 space-y-2">
          <div>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">Category</p>
            <p className="font-medium text-gray-900 dark:text-white text-sm">{adCategory ? adCategory.charAt(0).toUpperCase() + adCategory.slice(1) + ' Ads' : '—'}</p>
          </div>
          {platform && <div><p className="text-[10px] text-gray-400 dark:text-gray-500">Platform</p><p className="font-medium text-gray-900 dark:text-white text-sm">{platformLabel}</p></div>}
          {adFormat  && <div><p className="text-[10px] text-gray-400 dark:text-gray-500">Ad Format</p><p className="font-medium text-gray-900 dark:text-white text-sm">{formatLabel}</p></div>}
        </div>
      </div>

      {/* Metrics */}
      {enabledMetrics.length > 0 && (
        <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1 h-4 rounded bg-[#4880FF]" />
            <Label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Metrics ({enabledMetrics.length})</Label>
          </div>
          <div className="pl-3 space-y-1.5">
            {enabledMetrics.map(m => (
              <div key={m.id} className="bg-gray-50 dark:bg-gray-800 rounded-lg px-2.5 py-1.5 border border-gray-100 dark:border-gray-700 flex justify-between items-center">
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{m.label}</span>
                <span className="text-xs font-bold text-[#4880FF]">₹{m.price}/unit</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bundling */}
      {smartBundling && bundlingRules.some(r => r.primaryMetric) && (
        <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1 h-4 rounded bg-green-600" />
            <Label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">🎁 Bundling Rules</Label>
          </div>
          <div className="pl-3 space-y-2">
            {bundlingRules.filter(r => r.primaryMetric).map((rule, i) => (
              <div key={i} className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2.5 border border-green-200 dark:border-green-800">
                <p className="text-xs font-bold text-green-800 dark:text-green-300 capitalize mb-1">Buy: {rule.primaryMetric}</p>
                {rule.freeMetrics.map((fm: any, fi: number) => {
                  const parts = fm.ratio.split(':');
                  return (
                    <div key={fi} className="text-xs text-green-700 dark:text-green-400">
                      • Every {parts[0] || '?'} → {parts[1] || '?'} {fm.metric} FREE
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Estimate */}
      <div className="border-t border-gray-100 dark:border-gray-800 pt-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-4 rounded bg-[#dc2626]" />
          <Label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Estimated Price</Label>
        </div>
        <div className="pl-3">
          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3 border-2 border-red-200 dark:border-red-800">
            <p className="text-2xl font-bold text-[#dc2626]">₹{estimate.toFixed(2)}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{gstEnabled ? '✓ Including 18% GST' : '✗ GST not included'}</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">Based on sample quantities</p>
          </div>
        </div>
      </div>
    </div>
  );
}