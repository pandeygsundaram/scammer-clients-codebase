import React from "react";
import { Edit, Eye, Trash2, Calendar, ImageIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Service, ViewMode } from "../types/service";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  service: Service;
  viewMode?: ViewMode;
  onEdit: (service: Service) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, isActive: boolean) => void;
  onView: (service: Service) => void;
}

const categoryColors: Record<string, string> = {
  "Public Reputation": "bg-primary/10 text-primary",
  "SEO": "bg-success/10 text-success",
  "Database Profiles": "bg-purple-100 text-purple-700",
};

export function ServiceCard({ 
  service, 
  viewMode = "grid",
  onEdit, 
  onDelete, 
  onToggleActive, 
  onView 
}: ServiceCardProps) {
  // List View Layout
  if (viewMode === "list") {
    return (
      <div className="bg-card rounded-xl border border-border p-4 hover:shadow-md transition-shadow">
        <div className="flex items-center gap-4">
          {/* Thumbnail */}
          <div className="w-24 h-24 rounded-lg bg-muted overflow-hidden flex-shrink-0">
            {service.imageUrl ? (
              <img
                src={service.imageUrl}
                alt={service.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-muted-foreground/40" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Title Row */}
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-xl font-semibold text-foreground truncate">{service.name}</h3>
              {service.isManual && (
                <span className="text-xs font-medium px-2.5 py-1 bg-warning text-warning-foreground rounded-md flex-shrink-0">
                  Manual
                </span>
              )}
            </div>

            {/* Meta Row */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className={cn("text-xs font-medium px-2.5 py-1 rounded-md", categoryColors[service.category])}>
                {service.category}
              </span>
              <span className="text-muted-foreground">•</span>
              <span className="text-sm text-foreground">{service.platform}</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-sm text-muted-foreground">
                Created: {new Date(service.createdAt).toLocaleDateString("en-GB", { 
                  day: "2-digit", 
                  month: "short", 
                  year: "numeric" 
                })}
              </span>
            </div>

            {/* Price & Time Row */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-lg">
                <span className="text-sm text-muted-foreground">Price:</span>
                <span className="text-sm font-semibold text-foreground">₹{service.price.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-lg">
                <span className="text-sm text-muted-foreground">Time:</span>
                <span className="text-sm font-semibold text-foreground">{service.deliveryTime}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Active Toggle */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs font-semibold text-success uppercase tracking-wide">ACTIVE</span>
              <Switch
                checked={service.isActive}
                onCheckedChange={(checked) => onToggleActive(service.id, checked)}
              />
            </div>

            {/* Edit Button */}
            <button
              onClick={() => onEdit(service)}
              className="p-2.5 border border-border rounded-lg hover:bg-muted transition-colors"
              title="Edit"
            >
              <Edit className="w-5 h-5 text-muted-foreground" />
            </button>

            {/* View Button */}
            <button
              onClick={() => onView(service)}
              className="p-2.5 border border-border rounded-lg hover:bg-muted transition-colors"
              title="View"
            >
              <Eye className="w-5 h-5 text-muted-foreground" />
            </button>

            {/* Delete Button */}
            <button
              onClick={() => onDelete(service.id)}
              className="p-2.5 border border-border rounded-lg hover:bg-destructive/10 hover:border-destructive/30 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-5 h-5 text-destructive" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Grid View Layout (Original)
  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-shadow">
      {/* Image */}
      <div className="aspect-[4/3] relative bg-muted overflow-hidden">
        {service.imageUrl ? (
          <img
            src={service.imageUrl}
            alt={service.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-muted-foreground/40" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category & Status */}
        <div className="flex items-center justify-between mb-3">
          <span className={cn("text-xs font-medium px-2.5 py-1 rounded-md", categoryColors[service.category])}>
            {service.category}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-success uppercase">ACTIVE</span>
            <Switch
              checked={service.isActive}
              onCheckedChange={(checked) => onToggleActive(service.id, checked)}
              className="scale-75"
            />
          </div>
        </div>

        {/* Title */}
        <div className="flex items-center gap-2 mb-2">
          <h3 className="font-semibold text-foreground line-clamp-1">{service.name}</h3>
          {service.isManual && (
            <span className="text-xs font-medium px-2 py-0.5 bg-warning text-warning-foreground rounded">
              Manual
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {service.description}
        </p>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-4 text-sm">
          <div>
            <span className="text-muted-foreground">Platform: </span>
            <span className="font-medium text-foreground">{service.platform}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Time: </span>
            <span className="font-medium text-foreground">{service.deliveryTime}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Price: </span>
            <span className="font-medium text-foreground">₹{service.price.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Add-ons: </span>
            <span className="font-medium text-foreground">{service.addOns}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-4 border-t border-border">
          <button
            onClick={() => onEdit(service)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={() => onView(service)}
            className="p-2 border border-border rounded-lg hover:bg-muted transition-colors"
          >
            <Eye className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => onDelete(service.id)}
            className="p-2 border border-border rounded-lg hover:bg-destructive/10 hover:border-destructive/30 transition-colors group"
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </button>
        </div>

        {/* Created Date */}
        <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
          <Calendar className="w-3.5 h-3.5" />
          CREATED: {new Date(service.createdAt).toLocaleDateString("en-US", { 
            day: "2-digit", 
            month: "short", 
            year: "numeric" 
          }).toUpperCase()}
        </div>
      </div>
    </div>
  );
}
