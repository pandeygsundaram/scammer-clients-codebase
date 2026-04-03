import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Clock, TrendingUp, Check, Trash2, Upload, Loader2 } from "lucide-react";
import { Service } from "../types/service";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  SEOCategory, ServiceAddOn, ServiceProcess,
  createSEOService, updateSEOService, getSEOServiceById,
} from "@/lib/api/seoService";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ServiceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  service?: Service | null;
  onSave: () => Promise<void>;           // parent reloads the list after save
  categories: SEOCategory[];
}

const gstSlabs = [0, 5, 18, 40];

// ── Default add-on ──────────────────────────────────────────────────────────
const defaultAddOn = (): ServiceAddOn => ({
  name: "", description: "", price_stratergy: "fixed",
  price_multiplier: 0, service_discount: [],
});

// ── Default process step ────────────────────────────────────────────────────
const defaultStep = (): ServiceProcess => ({ title: "", description: "" });

export function ServiceDrawer({
  isOpen, onClose, service, onSave, categories,
}: ServiceDrawerProps) {
  const [activeTab, setActiveTab] = useState("details");
  const [isSaving, setIsSaving] = useState(false);

  // form state
  const [categoryId, setCategoryId]   = useState("");
  const [platformId, setPlatformId]   = useState("");
  const [description, setDescription] = useState("");
  const [deliveryTime, setDeliveryTime] = useState(7);
  const [features, setFeatures]       = useState<string[]>([""]);
  const [pkgName, setPkgName]         = useState("");
  const [pkgPrice, setPkgPrice]       = useState(0);
  const [pkgDesc, setPkgDesc]         = useState("");
  const [pkgDelivery, setPkgDelivery] = useState("7 days");
  const [includeGST, setIncludeGST]   = useState(true);
  const [gstRate, setGstRate]         = useState(18);
  const [processSteps, setProcessSteps] = useState<ServiceProcess[]>([defaultStep()]);
  const [addOns, setAddOns]           = useState<ServiceAddOn[]>([]);

  // Hydrate from existing service when editing
  useEffect(() => {
    if (!isOpen) return;

    if (service?.id) {
      // Load full detail from API
      getSEOServiceById(service.id).then((detail) => {
        setCategoryId(detail.category.id);
        setPlatformId(detail.platform.id);
        setDescription(detail.description);
        setDeliveryTime(detail.delivery_time);
        setFeatures(detail.features?.length ? detail.features : [""]);
        setPkgName(detail.base_package_name);
        setPkgPrice(parseFloat(detail.base_package_price) || 0);
        setPkgDesc(detail.base_package_description);
        setPkgDelivery(detail.base_package_delivery);
        setIncludeGST(detail.is_gst_included);
        setGstRate(detail.gst || 18);
        setProcessSteps(detail.service_process?.length ? detail.service_process : [defaultStep()]);
        setAddOns(detail.service_add_on || []);
      }).catch(() => toast.error("Failed to load service details"));
    } else {
      // Reset for create
      setCategoryId(""); setPlatformId(""); setDescription(""); setDeliveryTime(7);
      setFeatures([""]); setPkgName(""); setPkgPrice(0); setPkgDesc("");
      setPkgDelivery("7 days"); setIncludeGST(true); setGstRate(18);
      setProcessSteps([defaultStep()]); setAddOns([]);
    }
    setActiveTab("details");
  }, [isOpen, service]);

  const selectedCat = categories.find((c) => c.id === categoryId);
  const platforms = selectedCat?.seo_platforms || [];

  const handleSave = async () => {
    if (!categoryId || !platformId) { toast.error("Select a category and platform"); return; }
    if (!pkgName.trim())            { toast.error("Enter a package name"); return; }

    try {
      setIsSaving(true);
      const payload = {
        category: categoryId,
        platform: platformId,
        description,
        delivery_time: deliveryTime,
        features: features.filter((f) => f.trim()),
        base_package_name: pkgName,
        base_package_price: pkgPrice,
        base_package_description: pkgDesc,
        base_package_delivery: pkgDelivery,
        is_gst_included: includeGST,
        gst: gstRate,
        process: processSteps.filter((s) => s.title.trim()),
        add_ons: addOns,
      };

      if (service?.id) {
        await updateSEOService(service.id, payload);
        toast.success("Service updated");
      } else {
        await createSEOService(payload);
        toast.success("Service created");
      }

      await onSave();
    } catch (e: any) {
      toast.error(e.message || "Failed to save service");
    } finally {
      setIsSaving(false);
    }
  };

  const calculateTotal = () => {
    const gst = includeGST ? (pkgPrice * gstRate) / 100 : 0;
    return pkgPrice + gst;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-black/50 z-50" />

          <motion.div
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-screen w-full max-w-5xl bg-background z-50 shadow-2xl overflow-hidden flex flex-col">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
              <div>
                <h2 className="text-xl font-bold text-foreground">{service ? "Edit Service" : "Create New Service"}</h2>
                <p className="text-sm text-muted-foreground">Set up a service offering for producers</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={handleSave} disabled={isSaving}
                  className="px-6 py-2 text-sm font-medium bg-[#4880FF] text-white rounded-lg hover:bg-[#386fe5] disabled:opacity-50 transition-colors flex items-center gap-2">
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSaving ? "Saving…" : service ? "Update" : "Publish"}
                </button>
                <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors ml-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden flex">
              {/* Form */}
              <div className="flex-1 overflow-y-auto p-6 pb-12">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                  <TabsList className="grid w-full max-w-md grid-cols-2 bg-muted p-1 rounded-lg">
                    <TabsTrigger value="details" className="rounded-md">Service Details</TabsTrigger>
                    <TabsTrigger value="pricing" className="rounded-md">Pricing & Add-ons</TabsTrigger>
                  </TabsList>

                  {/* ── DETAILS TAB ── */}
                  <TabsContent value="details" className="space-y-6 mt-6">

                    {/* Category + Platform */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">Category & Platform</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-1.5 block">
                            Category <span className="text-destructive">*</span>
                          </label>
                          <Select value={categoryId} onValueChange={(v) => { setCategoryId(v); setPlatformId(""); }}>
                            <SelectTrigger className="bg-muted border-0"><SelectValue placeholder="Select category" /></SelectTrigger>
                            <SelectContent>
                              {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-1.5 block">
                            Platform <span className="text-destructive">*</span>
                          </label>
                          <Select value={platformId} onValueChange={setPlatformId} disabled={!categoryId}>
                            <SelectTrigger className="bg-muted border-0"><SelectValue placeholder="Select platform" /></SelectTrigger>
                            <SelectContent>
                              {platforms.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    {/* Basic Info */}
                    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                      <h3 className="font-semibold text-foreground">Basic Information</h3>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-1.5 block">Description</label>
                        <Textarea value={description} onChange={(e) => setDescription(e.target.value)}
                          placeholder="Describe this service..." className="bg-muted border-0 min-h-[100px]" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-1.5 block">Delivery Time (days)</label>
                          <Input type="number" value={deliveryTime} onChange={(e) => setDeliveryTime(parseInt(e.target.value) || 7)}
                            className="bg-muted border-0" />
                        </div>
                      </div>
                    </div>

                    {/* Features */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-foreground">Key Features</h3>
                        <button onClick={() => setFeatures([...features, ""])}
                          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                          <Plus className="w-4 h-4" /> Add
                        </button>
                      </div>
                      <div className="space-y-2">
                        {features.map((f, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded bg-[#4880FF]/10 text-[#4880FF] flex items-center justify-center flex-shrink-0">
                              <Check className="w-3.5 h-3.5" />
                            </div>
                            <Input value={f} onChange={(e) => {
                              const n = [...features]; n[i] = e.target.value; setFeatures(n);
                            }} placeholder="Feature..." className="bg-muted border-0" />
                            {features.length > 1 && (
                              <button onClick={() => setFeatures(features.filter((_, j) => j !== i))}
                                className="text-muted-foreground hover:text-destructive">
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Process */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-foreground">Process Steps</h3>
                        <button onClick={() => setProcessSteps([...processSteps, defaultStep()])}
                          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                          <Plus className="w-4 h-4" /> Add Step
                        </button>
                      </div>
                      <div className="space-y-4">
                        {processSteps.map((step, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#4880FF]/10 text-[#4880FF] flex items-center justify-center text-sm font-medium flex-shrink-0">{i + 1}</div>
                            <div className="flex-1 space-y-2">
                              <Input value={step.title} onChange={(e) => {
                                const n = [...processSteps]; n[i] = { ...n[i], title: e.target.value }; setProcessSteps(n);
                              }} placeholder="Step title (e.g. Discovery)" className="bg-muted border-0" />
                              <Input value={step.description} onChange={(e) => {
                                const n = [...processSteps]; n[i] = { ...n[i], description: e.target.value }; setProcessSteps(n);
                              }} placeholder="Brief description..." className="bg-muted border-0" />
                            </div>
                            {processSteps.length > 1 && (
                              <button onClick={() => setProcessSteps(processSteps.filter((_, j) => j !== i))}
                                className="p-2 text-muted-foreground hover:text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  {/* ── PRICING TAB ── */}
                  <TabsContent value="pricing" className="space-y-6 mt-6">

                    {/* Base Package */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">Base Package</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Package Name</label>
                          <Input value={pkgName} onChange={(e) => setPkgName(e.target.value)}
                            placeholder="e.g. Google Review Page Creation" className="bg-muted border-0" />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Price (₹)</label>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">₹</span>
                            <Input type="number" value={pkgPrice} onChange={(e) => setPkgPrice(parseInt(e.target.value) || 0)}
                              className="bg-muted border-0" />
                          </div>
                        </div>
                      </div>
                      <div className="mb-4">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Description</label>
                        <Input value={pkgDesc} onChange={(e) => setPkgDesc(e.target.value)}
                          placeholder="What is included..." className="bg-muted border-0" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Delivery</label>
                        <Input value={pkgDelivery} onChange={(e) => setPkgDelivery(e.target.value)}
                          placeholder="e.g. 7 days" className="bg-muted border-0 w-40" />
                      </div>
                    </div>

                    {/* Add-ons */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-foreground">Add-ons</h3>
                        <button onClick={() => setAddOns([...addOns, defaultAddOn()])}
                          className="flex items-center gap-1 text-sm text-[#4880FF] hover:underline">
                          <Plus className="w-4 h-4" /> Add
                        </button>
                      </div>
                      {addOns.length === 0 && (
                        <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                          <p className="text-muted-foreground text-sm mb-3">No add-ons yet</p>
                          <button onClick={() => setAddOns([defaultAddOn()])}
                            className="text-[#4880FF] text-sm font-medium hover:underline">Add first add-on</button>
                        </div>
                      )}
                      <div className="space-y-4">
                        {addOns.map((addOn, i) => (
                          <div key={i} className="border border-border rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-foreground">Add-on #{i + 1}</span>
                              <button onClick={() => setAddOns(addOns.filter((_, j) => j !== i))}
                                className="text-muted-foreground hover:text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Name</label>
                                <Input value={addOn.name} onChange={(e) => {
                                  const n = [...addOns]; n[i] = { ...n[i], name: e.target.value }; setAddOns(n);
                                }} placeholder="e.g. Monthly Maintenance" className="bg-muted border-0 h-9 text-sm" />
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Strategy</label>
                                <Select value={addOn.price_stratergy} onValueChange={(v) => {
                                  const n = [...addOns]; n[i] = { ...n[i], price_stratergy: v as "fixed" | "per_unit" }; setAddOns(n);
                                }}>
                                  <SelectTrigger className="bg-muted border-0 h-9 text-sm"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="fixed"><Clock className="w-3.5 h-3.5 inline mr-1" />Fixed Price</SelectItem>
                                    <SelectItem value="per_unit"><TrendingUp className="w-3.5 h-3.5 inline mr-1" />Per Unit</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Price (₹)</label>
                                <Input type="number" value={Number(addOn.price_multiplier)} onChange={(e) => {
                                  const n = [...addOns]; n[i] = { ...n[i], price_multiplier: parseFloat(e.target.value) || 0 }; setAddOns(n);
                                }} className="bg-muted border-0 h-9 text-sm" />
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Description</label>
                                <Input value={addOn.description} onChange={(e) => {
                                  const n = [...addOns]; n[i] = { ...n[i], description: e.target.value }; setAddOns(n);
                                }} placeholder="Brief description" className="bg-muted border-0 h-9 text-sm" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* GST */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">Tax Configuration</h3>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="font-medium text-foreground">Include GST</p>
                          <p className="text-sm text-muted-foreground">Apply Goods & Services Tax</p>
                        </div>
                        <Switch checked={includeGST} onCheckedChange={setIncludeGST} />
                      </div>
                      {includeGST && (
                        <div>
                          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">Tax Slab</label>
                          <div className="flex gap-2">
                            {gstSlabs.map((slab) => (
                              <button key={slab} onClick={() => setGstRate(slab)}
                                className={cn("px-4 py-2 rounded-lg text-sm font-medium border transition-colors",
                                  gstRate === slab ? "border-[#4880FF] bg-[#4880FF]/5 text-[#4880FF]" : "border-border text-muted-foreground hover:bg-muted")}>
                                {slab}%
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              {/* Live Preview */}
              <div className="w-[420px] border-l border-border bg-card hidden lg:flex flex-col">
                <div className="p-6 pb-4 border-b border-border">
                  <h3 className="text-lg font-bold text-foreground">Live Preview</h3>
                  <p className="text-sm text-muted-foreground">How producers will see this service</p>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  {/* Hero card */}
                  <div className="rounded-xl p-5 text-white"
                    style={{ background: "linear-gradient(135deg, hsl(260 60% 55%) 0%, hsl(280 70% 60%) 50%, hsl(217 91% 60%) 100%)" }}>
                    <div className="flex gap-2 mb-3">
                      <span className="px-2.5 py-1 bg-white/20 rounded-full text-xs font-medium">
                        {selectedCat?.name || "Category"}
                      </span>
                    </div>
                    <h4 className="text-xl font-bold mb-1">{pkgName || "Package Name"}</h4>
                    <p className="text-white/80 text-sm mb-4">{description || "No description yet"}</p>
                    <div className="flex gap-5 text-sm">
                      <div>
                        <p className="text-white/70 text-xs">Delivery</p>
                        <p className="font-medium">{deliveryTime} days</p>
                      </div>
                      <div>
                        <p className="text-white/70 text-xs">Add-ons</p>
                        <p className="font-medium">{addOns.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Features */}
                  {features.filter((f) => f.trim()).length > 0 && (
                    <div>
                      <h4 className="font-bold text-foreground mb-2 text-sm">What&apos;s Included</h4>
                      <div className="space-y-1.5">
                        {features.filter((f) => f.trim()).map((f, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span className="text-foreground">{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Price breakdown */}
                  <div className="border border-border rounded-xl p-4">
                    <h4 className="font-bold text-foreground mb-3 text-sm">Price Breakdown</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Base Package</span>
                        <span>₹{pkgPrice.toLocaleString()}</span>
                      </div>
                      {includeGST && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">GST ({gstRate}%)</span>
                          <span>₹{((pkgPrice * gstRate) / 100).toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-border font-semibold">
                        <span>Total</span>
                        <span className="text-[#4880FF]">₹{calculateTotal().toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Add-ons preview */}
                  {addOns.length > 0 && (
                    <div>
                      <h4 className="font-bold text-foreground mb-2 text-sm">Add-ons ({addOns.length})</h4>
                      <div className="space-y-2">
                        {addOns.map((a, i) => (
                          <div key={i} className="border border-border rounded-lg p-3 flex items-center justify-between">
                            <div>
                              <p className="font-medium text-foreground text-sm">{a.name || `Add-on #${i + 1}`}</p>
                              <p className="text-xs text-muted-foreground capitalize">{a.price_stratergy.replace("_", " ")}</p>
                            </div>
                            <span className="text-[#4880FF] font-bold text-sm">₹{Number(a.price_multiplier).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
