import React from "react";
import { X, Clock, TrendingUp, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Service } from "../types/service";

interface ServiceViewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  service: Service | null;
  onEdit: (service: Service) => void;
}

export function ServiceViewDialog({ isOpen, onClose, service, onEdit }: ServiceViewDialogProps) {
  if (!service) return null;

  const handleEdit = () => {
    onClose();
    onEdit(service);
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

          {/* Side Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-screen w-full max-w-lg bg-background z-50 shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-border flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-foreground">{service.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">Complete service details and preview</p>
                
                {/* Badges */}
                <div className="flex gap-2 mt-4 flex-wrap">
                  <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium">
                    {service.category}
                  </span>
                  <span className="px-3 py-1.5 bg-muted text-foreground rounded-full text-sm font-medium border border-border">
                    Platform: {service.platform}
                  </span>
                  {service.isActive && (
                    <span className="px-3 py-1.5 bg-warning/20 text-warning-foreground rounded-full text-sm font-medium">
                      Featured
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Service Image */}
              {service.imageUrl && (
                <div className="aspect-[16/9] bg-muted rounded-xl overflow-hidden">
                  <img
                    src={service.imageUrl}
                    alt={service.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Overview */}
              <div>
                <h4 className="text-2xl font-bold text-foreground mb-3">Overview</h4>
                <p className="text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="border-t border-border" />

              {/* Process Steps */}
              {service.processSteps && service.processSteps.length > 0 && (
                <div>
                  <h4 className="text-2xl font-bold text-foreground mb-4">Process</h4>
                  <div className="space-y-3">
                    {service.processSteps.map((step, index) => (
                      <div key={step.id} className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold flex-shrink-0">
                          {index + 1}
                        </div>
                        <p className="text-foreground pt-1">{step.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* What's Included */}
              {service.keyFeatures && service.keyFeatures.length > 0 && (
                <div>
                  <h4 className="text-2xl font-bold text-foreground mb-4">What&apos;s Included</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {service.keyFeatures.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                        <span className="text-foreground text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-border" />

              {/* Price Stats */}
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Base Price</p>
                  <p className="text-lg font-bold text-foreground">₹{service.price.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Delivery</p>
                  <p className="text-lg font-bold text-foreground">{service.deliveryTime}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Discount</p>
                  <p className="text-lg font-bold text-foreground">10%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Est. Reach</p>
                  <p className="text-lg font-bold text-foreground">{service.estimatedReach || "N/A"}</p>
                </div>
              </div>

              {/* Available Add-ons */}
              <div>
                <h4 className="text-2xl font-bold text-foreground mb-4">Available Add-ons ({service.addOns})</h4>
                <div className="space-y-3">
                  <div className="border border-border rounded-xl p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="font-bold text-foreground">Monthly Maintenance</h5>
                        <p className="text-sm text-muted-foreground">Ongoing profile updates and review monitoring</p>
                      </div>
                      <span className="text-primary font-bold">₹1,000</span>
                    </div>
                  </div>
                  <div className="border border-border rounded-xl p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="font-bold text-foreground">Additional Reviews</h5>
                        <p className="text-sm text-muted-foreground">Extra verified reviews beyond the base package</p>
                        <p className="text-xs text-muted-foreground mt-1">Min: 1 | Max: 50 | Default: 5</p>
                      </div>
                      <span className="text-primary font-bold">₹150/review</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Package Tier */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                <h5 className="font-bold text-primary text-lg">
                  {service.packageName || `${service.name} - Basic`}
                </h5>
                <p className="text-sm text-muted-foreground">
                  {service.packageDescription || service.description}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border">
              <button
                onClick={handleEdit}
                className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                Edit Service Details
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
