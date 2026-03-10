import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Clock, TrendingUp, Check, Trash2, Upload } from "lucide-react";
import { Service, ProcessStep } from "../types/service";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categories, platforms } from "../data/mockServices";
import { cn } from "@/lib/utils";

interface ServiceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  service?: Service | null;
  onSave: (service: Partial<Service>) => void;
}

const verificationTypes = ["Verified", "Manual", "Auto"];
const deliveryOptions = ["3 days", "5 days", "7 days", "10 days", "14 days", "21 days", "30 days"];
const gstSlabs = [0, 5, 18, 40];

// ✅ DEFAULT INITIAL STATE - prevents undefined values
const DEFAULT_FORM_DATA: Partial<Service> = {
  name: "",
  description: "",
  category: "Public Reputation",
  platform: "",
  price: 8000,
  deliveryTime: "7 days",
  verificationStatus: "",
  estimatedReach: "",
  processSteps: [{ id: "1", title: "", description: "" }],
  keyFeatures: [""],
  packageName: "",
  packageDescription: "",
  includeGST: true,
  gstRate: 18,
  isActive: true,
};

export function ServiceDrawer({ isOpen, onClose, service, onSave }: ServiceDrawerProps) {
  const [activeTab, setActiveTab] = useState("details");
  const [formData, setFormData] = useState<Partial<Service>>(DEFAULT_FORM_DATA);

  useEffect(() => {
    if (service) {
      // ✅ Ensure all fields have defined values
      setFormData({
        ...DEFAULT_FORM_DATA,
        ...service,
        // Ensure arrays are never undefined
        processSteps: service.processSteps || [{ id: "1", title: "", description: "" }],
        keyFeatures: service.keyFeatures || [""],
      });
    } else {
      // ✅ Reset to default when creating new service
      setFormData(DEFAULT_FORM_DATA);
    }
  }, [service, isOpen]);

  const addProcessStep = () => {
    const newStep: ProcessStep = {
      id: Date.now().toString(),
      title: "",
      description: "",
    };
    setFormData({
      ...formData,
      processSteps: [...(formData.processSteps || []), newStep],
    });
  };

  const addKeyFeature = () => {
    setFormData({
      ...formData,
      keyFeatures: [...(formData.keyFeatures || []), ""],
    });
  };

  const updateProcessStep = (id: string, field: "title" | "description", value: string) => {
    setFormData({
      ...formData,
      processSteps: formData.processSteps?.map((step) =>
        step.id === id ? { ...step, [field]: value } : step
      ),
    });
  };

  const removeProcessStep = (id: string) => {
    setFormData({
      ...formData,
      processSteps: formData.processSteps?.filter((step) => step.id !== id),
    });
  };

  const updateKeyFeature = (index: number, value: string) => {
    const features = [...(formData.keyFeatures || [])];
    features[index] = value;
    setFormData({ ...formData, keyFeatures: features });
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  const calculateTotal = () => {
    const base = formData.price || 0;
    const gst = formData.includeGST ? (base * (formData.gstRate || 0)) / 100 : 0;
    return base + gst;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-screen w-full max-w-5xl bg-background z-50 shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {service ? "Edit Service" : "Create New Service"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Set up a new service offering for producers
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Save Draft
                </button>
                <button
                  onClick={handleSave}
                  className="px-6 py-2 text-sm font-medium bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
                >
                  Publish
                </button>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-muted rounded-lg transition-colors ml-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden flex">
              {/* Form Side */}
              <div className="flex-1 overflow-y-auto p-6 pb-12">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                  <TabsList className="grid w-full max-w-md grid-cols-2 bg-muted p-1 rounded-lg">
                    <TabsTrigger value="details" className="rounded-md">Service Details</TabsTrigger>
                    <TabsTrigger value="pricing" className="rounded-md">Add-ons & Pricing</TabsTrigger>
                  </TabsList>

                  <TabsContent value="details" className="space-y-6 mt-6">
                    {/* Basic Information */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">Basic Information</h3>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-foreground mb-1.5 block">
                              Category <span className="text-destructive">*</span>
                            </label>
                            <Select
                              value={formData.category || "Public Reputation"}
                              onValueChange={(value) => setFormData({ ...formData, category: value as Service["category"] })}
                            >
                              <SelectTrigger className="bg-muted border-0">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                              <SelectContent>
                                {categories.filter(c => c !== "All Categories").map((cat) => (
                                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground mb-1.5 block">
                              Platform <span className="text-destructive">*</span>
                            </label>
                            <Select
                              value={formData.platform || ""}
                              onValueChange={(value) => setFormData({ ...formData, platform: value })}
                            >
                              <SelectTrigger className="bg-muted border-0">
                                <SelectValue placeholder="Select platform" />
                              </SelectTrigger>
                              <SelectContent>
                                {platforms.map((p) => (
                                  <SelectItem key={p} value={p}>{p}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <label className="text-sm font-medium text-foreground mb-1.5 block">
                            Service Name <span className="text-destructive">*</span>
                          </label>
                          <Input
                            value={formData.name || ""}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g., BookMyShow Page Creation"
                            className="bg-muted border-0"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-foreground mb-1.5 block">
                              Verification Type <span className="text-destructive">*</span>
                            </label>
                            <Select
                              value={formData.verificationStatus || ""}
                              onValueChange={(value) => setFormData({ ...formData, verificationStatus: value })}
                            >
                              <SelectTrigger className="bg-muted border-0">
                                <SelectValue placeholder="Select verification" />
                              </SelectTrigger>
                              <SelectContent>
                                {verificationTypes.map((v) => (
                                  <SelectItem key={v} value={v}>{v}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground mb-1.5 block">
                              Estimated Reach
                            </label>
                            <Input
                              value={formData.estimatedReach || ""}
                              onChange={(e) => setFormData({ ...formData, estimatedReach: e.target.value })}
                              placeholder="e.g., 1M+ users"
                              className="bg-muted border-0"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Overview */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">Overview</h3>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-1.5 block">
                          Description <span className="text-destructive">*</span>
                        </label>
                        <Textarea
                          value={formData.description || ""}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          placeholder="Describe what this service does and its benefits..."
                          className="bg-muted border-0 min-h-[120px]"
                        />
                      </div>
                    </div>

                    {/* Preview Image */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">Preview Image</h3>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">SERVICE GALLERY</p>
                      <p className="text-sm text-muted-foreground mb-4">0/6</p>
                      
                      <div className="grid grid-cols-3 gap-4">
                        <div className="aspect-[4/3] border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors">
                          <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                          <span className="text-sm font-medium text-foreground">Click to upload</span>
                          <span className="text-xs text-muted-foreground">or drag and drop</span>
                        </div>
                        <div className="aspect-[4/3] border-2 border-dashed border-border rounded-lg flex items-center justify-center">
                          <Plus className="w-6 h-6 text-muted-foreground" />
                        </div>
                      </div>
                    </div>

                    {/* Process */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-foreground">Process</h3>
                        <button
                          onClick={addProcessStep}
                          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                        >
                          <Plus className="w-4 h-4" /> Add Step
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        {(formData.processSteps || []).map((step, index) => (
                          <div key={step.id} className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-medium flex-shrink-0">
                              {index + 1}
                            </div>
                            <div className="flex-1 space-y-2">
                              <Input
                                value={step.title || ""}
                                onChange={(e) => updateProcessStep(step.id, "title", e.target.value)}
                                placeholder="Step headline (e.g., Discovery)"
                                className="bg-muted border-0"
                              />
                              <Input
                                value={step.description || ""}
                                onChange={(e) => updateProcessStep(step.id, "description", e.target.value)}
                                placeholder="Brief description of this step..."
                                className="bg-muted border-0"
                              />
                            </div>
                            {formData.processSteps && formData.processSteps.length > 1 && (
                              <button
                                onClick={() => removeProcessStep(step.id)}
                                className="p-2 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* What's Included */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">What&apos;s Included</h3>
                      
                      <div className="mb-4">
                        <label className="text-sm font-medium text-foreground mb-1.5 block">
                          Delivery Time
                        </label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            value={parseInt(formData.deliveryTime || "7")}
                            onChange={(e) => setFormData({ ...formData, deliveryTime: `${e.target.value} days` })}
                            className="bg-muted border-0 w-20"
                          />
                          <span className="text-sm text-muted-foreground">Business Days</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <label className="text-sm font-medium text-foreground">Key Features</label>
                        <button
                          onClick={addKeyFeature}
                          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                        >
                          <Plus className="w-4 h-4" /> Add Item
                        </button>
                      </div>
                      
                      <div className="space-y-2">
                        {(formData.keyFeatures || []).map((feature, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                              <Check className="w-4 h-4" />
                            </div>
                            <Input
                              value={feature || ""}
                              onChange={(e) => updateKeyFeature(index, e.target.value)}
                              placeholder="Feature or benefit..."
                              className="bg-muted border-0"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="pricing" className="space-y-6 mt-6">
                    {/* Base Package */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">Base Package</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">
                            Package Name
                          </label>
                          <Input
                            value={formData.packageName || ""}
                            onChange={(e) => setFormData({ ...formData, packageName: e.target.value })}
                            placeholder="e.g., Google Review Page Creation"
                            className="bg-muted border-0"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">
                            Price (₹)
                          </label>
                          <div className="flex items-center">
                            <span className="text-muted-foreground mr-2">₹</span>
                            <Input
                              type="number"
                              value={formData.price || 0}
                              onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                              placeholder="8000"
                              className="bg-muted border-0"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">
                          Description
                        </label>
                        <Input
                          value={formData.packageDescription || ""}
                          onChange={(e) => setFormData({ ...formData, packageDescription: e.target.value })}
                          placeholder="Brief description of what is included..."
                          className="bg-muted border-0"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">
                          Delivery Time
                        </label>
                        <Select
                          value={formData.deliveryTime || "7 days"}
                          onValueChange={(value) => setFormData({ ...formData, deliveryTime: value })}
                        >
                          <SelectTrigger className="bg-muted border-0 w-40">
                            <SelectValue placeholder="Select time" />
                          </SelectTrigger>
                          <SelectContent>
                            {deliveryOptions.map((opt) => (
                              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Add-ons */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-foreground">Add-ons & Upgrades</h3>
                          <p className="text-sm text-muted-foreground">Configure optional extras for the client</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="w-4 h-4" /> Fixed Price
                          </div>
                          <div className="flex items-center gap-2 text-sm text-primary">
                            <TrendingUp className="w-4 h-4" /> Per Unit
                          </div>
                        </div>
                      </div>

                      <div className="border-2 border-dashed border-border rounded-xl p-8 text-center mt-4">
                        <p className="text-muted-foreground mb-4">Choose an add-on type to start</p>
                        <div className="flex items-center justify-center gap-4">
                          <button className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
                            <Clock className="w-4 h-4" /> Fixed Price
                          </button>
                          <button className="flex items-center gap-2 px-4 py-2 text-sm text-primary">
                            <TrendingUp className="w-4 h-4" /> Per Unit
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Final Pricing */}
                    <div className="bg-card border border-border rounded-xl p-6">
                      <h3 className="font-semibold text-foreground mb-4">Final Pricing Adjustments</h3>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="font-medium text-foreground">Include GST</p>
                          <p className="text-sm text-muted-foreground">Apply Goods & Services Tax</p>
                        </div>
                        <Switch
                          checked={formData.includeGST ?? true}
                          onCheckedChange={(checked) => setFormData({ ...formData, includeGST: checked })}
                        />
                      </div>

                      {formData.includeGST && (
                        <div>
                          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
                            Tax Slab
                          </label>
                          <div className="flex gap-2">
                            {gstSlabs.map((slab) => (
                              <button
                                key={slab}
                                onClick={() => setFormData({ ...formData, gstRate: slab })}
                                className={cn(
                                  "px-4 py-2 rounded-lg text-sm font-medium border transition-colors",
                                  (formData.gstRate ?? 18) === slab
                                    ? "border-primary bg-primary/5 text-primary"
                                    : "border-border text-muted-foreground hover:bg-muted"
                                )}
                              >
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

              {/* Preview Side - Unified for Both Tabs */}
              <div className="w-[450px] border-l border-border bg-card hidden lg:flex flex-col">
                {/* Live Preview Header */}
                <div className="p-6 pb-4">
                  <h3 className="text-xl font-bold text-foreground">Live Preview</h3>
                  <p className="text-sm text-muted-foreground">How producers will see this service</p>
                </div>

                {/* Scrollable Preview Content - Same for both tabs */}
                <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-6">
                  {/* Service Preview Card - Gradient */}
                  <div 
                    className="rounded-xl p-5 text-white"
                    style={{ background: "linear-gradient(135deg, hsl(260 60% 55%) 0%, hsl(280 70% 60%) 50%, hsl(217 91% 60%) 100%)" }}
                  >
                    <div className="flex gap-2 mb-3">
                      <span className="px-2.5 py-1 bg-white/20 rounded-full text-xs font-medium">Profiles</span>
                      <span className="px-2.5 py-1 bg-white/20 rounded-full text-xs font-medium">Trending</span>
                    </div>
                    <h4 className="text-2xl font-bold mb-1">{formData.name || "Service Name"}</h4>
                    <p className="text-white/80 text-sm mb-4">{formData.category || "SEO Optimisation"}</p>
                    
                    <div className="flex gap-5 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <div>
                          <p className="text-white/70 text-xs">Delivery</p>
                          <p className="font-medium">{formData.deliveryTime || "7 Days"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/70 rounded" />
                        <div>
                          <p className="text-white/70 text-xs">Verification</p>
                          <p className="font-medium">{formData.verificationStatus || "Not Set"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        <div>
                          <p className="text-white/70 text-xs">Est. Reach</p>
                          <p className="font-medium">{formData.estimatedReach || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Overview Section */}
                  <div>
                    <h4 className="text-xl font-bold text-foreground mb-2">Overview</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {formData.description || "No overview provided yet."}
                    </p>
                  </div>

                  <div className="border-t border-border" />

                  {/* Package Details */}
                  <div className="border border-border rounded-xl p-4">
                    <h4 className="font-bold text-foreground mb-3">Package Details</h4>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">Base Package</p>
                        <p className="text-sm text-primary">{formData.packageName || "Package Name"}</p>
                      </div>
                      <p className="font-bold text-primary">₹{(formData.price || 0).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="border border-border rounded-xl p-4">
                    <h4 className="font-bold text-foreground mb-3">Price Breakdown</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Base Package</span>
                        <span className="text-foreground">₹{(formData.price || 0).toLocaleString()}</span>
                      </div>
                      {formData.includeGST && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">GST ({formData.gstRate || 18}%)</span>
                          <span className="text-foreground">
                            ₹{(((formData.price || 0) * (formData.gstRate || 18)) / 100).toLocaleString()}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-border font-medium">
                        <span className="text-foreground">Total Amount</span>
                        <span className="text-primary font-bold">₹{calculateTotal().toLocaleString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      Expected Delivery: {formData.deliveryTime || "7 business days"}
                    </div>
                  </div>

                  {/* Add to Cart Button */}
                  <button className="w-full py-3 bg-destructive text-destructive-foreground rounded-full font-medium hover:bg-destructive/90 transition-colors">
                    Add to Cart
                  </button>

                  {/* Compare & Save Links */}
                  <div className="flex gap-8 justify-center">
                    <button className="text-sm font-medium text-foreground hover:text-primary transition-colors">Compare</button>
                    <button className="text-sm font-medium text-foreground hover:text-primary transition-colors">Save</button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}