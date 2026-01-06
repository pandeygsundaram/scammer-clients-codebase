// components/workspace/transit-media/vehicle-form/Step2AdFormats.tsx - COMPLETE REDESIGN

'use client';

import React, { useState } from 'react';
import { Plus, Eye, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { EditAdFormatModal } from './EditAdFormatModal';
import { useToast } from '@/hooks/use-toast';
import type { CreateAdFormatPayload } from '@/types/transitMedia';

interface Step2AdFormatsProps {
  addedFormats: CreateAdFormatPayload[];
  onAddFormat: (format: CreateAdFormatPayload) => void;
  onRemoveFormat: (index: number) => void;
  vehicleCode: string;
}

// Reference formats based on vehicle type
const getReferenceFormats = (vehicleCode: string) => {
  const references: Record<string, any[]> = {
    'auto_rickshaw': [
      {
        id: '1',
        name: 'Outfitted Backlit Ad Box',
        description: 'Tricycles outfitted with backlit advertising boxes on all four sides, provide an eye-catching and effective way to promote brands. Operating within a designated 3-4 km radius',
        area: '15 sq ft',
        type: 'Full Wrap',
      },
    ],
    'tricycle': [
      {
        id: '1',
        name: 'Outfitted Backlit Ad Box',
        description: 'Tricycles outfitted with backlit advertising boxes on all four sides',
        area: '15 sq ft',
        type: 'Full Wrap',
      },
    ],
    'mobile_van': [
      {
        id: '1',
        name: 'Mobile Van Hoarding',
        description: 'Mobile van advertising is a powerful way to maximize brand visibility, offering an 8-hour daily presence as a moving billboard.',
        area: '72 sq ft',
        type: '2 Sides',
      },
      {
        id: '2',
        name: 'Mobile Van LED Screen',
        description: 'Ads are displayed on LED screens placed on the driver\'s side of the van which travels approx. 8 hours per day.',
        area: '32 sq ft',
        type: '2 Sides',
      },
      {
        id: '3',
        name: '3D Digital Screen on Mobile Van',
        description: 'Ads displayed on a 3D Digital Screen mounted on a mobile van, operating for around 8 hours a day through high-traffic areas.',
        area: '50 sq ft',
        type: '1 Side',
      },
    ],
    'promotion_tablo': [
      {
        id: '1',
        name: 'Film Promotion Tablo',
        description: 'Film Movie Team travel across city and do the Publicity. Playing Song, Trailer, Poster and other content. Communicate with Public, ask Reaction, Play fun activities.',
        area: '60 sq ft',
        type: 'Full Wrap',
      },
    ],
  };
  
  return references[vehicleCode] || [];
};

export function Step2AdFormats({
  addedFormats,
  onAddFormat,
  onRemoveFormat,
  vehicleCode,
}: Step2AdFormatsProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingFormat, setEditingFormat] = useState<{ format: CreateAdFormatPayload; index: number } | null>(null);
  const { toast } = useToast();

  const referenceFormats = getReferenceFormats(vehicleCode);

  const handleAddNew = () => {
    setEditingFormat(null);
    setShowEditModal(true);
  };

  const handleEditFormat = (format: CreateAdFormatPayload, index: number) => {
    setEditingFormat({ format, index });
    setShowEditModal(true);
  };

  const handleSaveFormat = (format: CreateAdFormatPayload) => {
    if (editingFormat) {
      // Update existing format
      const updated = [...addedFormats];
      updated[editingFormat.index] = format;
      onAddFormat(format); // This will trigger parent update
      toast({
        title: 'Format Updated',
        description: `${format.name} has been updated.`,
      });
    } else {
      // Add new format
      onAddFormat(format);
      toast({
        title: 'Format Added',
        description: `${format.name} has been added to your formats.`,
      });
    }
    setShowEditModal(false);
    setEditingFormat(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Reference Ad Formats */}
        <div className="form-section">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Reference Ad Formats</h2>
              <p className="text-sm text-muted-foreground">Select a reference to start</p>
            </div>
            <Button variant="outline" size="sm">
              References
            </Button>
          </div>

          <ScrollArea className="h-[500px] pr-4">
            {referenceFormats.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-center border-2 border-dashed border-border rounded-lg">
                <p className="text-muted-foreground">No reference formats available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {referenceFormats.map((ref) => (
                  <div
                    key={ref.id}
                    className="p-4 border border-border rounded-lg hover:border-primary transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-foreground group-hover:text-primary">
                        {ref.name}
                      </h3>
                      <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                        ✓ Added
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {ref.description}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{ref.area}</span>
                      <span>•</span>
                      <span>{ref.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Right: Added Ad Formats */}
        <div className="form-section">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Added Ad Formats</h2>
              <p className="text-sm text-muted-foreground">Manage your fleet formats</p>
            </div>
            <Button 
              size="sm" 
              className="bg-primary text-primary-foreground hover:bg-primary-hover"
              onClick={handleAddNew}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New
            </Button>
          </div>

          <ScrollArea className="h-[500px] pr-4">
            {addedFormats.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-border rounded-lg">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <Eye className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-medium mb-2">No formats added yet</p>
                <p className="text-sm text-muted-foreground mb-4">Create ad formats to enable bookings</p>
                <Button onClick={handleAddNew} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Format
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {addedFormats.map((format, index) => (
                  <div key={index} className="p-4 border border-border rounded-lg group hover:border-primary transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-medium text-foreground">{format.name}</h3>
                        {format.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {format.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditFormat(format, index)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onRemoveFormat(index)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase">Dimensions</p>
                        <p className="text-sm text-foreground">
                          {format.display_area}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase">Total Area</p>
                        <p className="text-sm text-primary font-medium flex items-center gap-1">
                          <span>⬡</span> {format.total_area.toFixed(2)} sq ft
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase">Daily Rate</p>
                        <p className="text-foreground font-medium">₹{format.daily_rate} /day</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground uppercase">Setup & Tax</p>
                        <p className="text-sm text-foreground">
                          Install: {format.installation_charge ? `₹${format.installation_charge}` : 'Free'}
                          {' • '}
                          GST: {format.gst_percent || 0}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>

      {/* Live Preview Section - Below the two columns */}
      <div className="form-section bg-muted/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Eye className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="font-medium text-foreground">Live Preview</h3>
            <p className="text-xs text-muted-foreground">Updates in real-time</p>
          </div>
        </div>

        <div className="bg-background rounded-lg border-2 border-dashed border-border p-12 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Eye className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="font-medium text-foreground mb-2">Preview Canvas</p>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Select an ad format or create a new one to see it visualized here
          </p>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <EditAdFormatModal
          vehicleCode={vehicleCode}
          initialData={editingFormat?.format}
          onSave={handleSaveFormat}
          onCancel={() => {
            setShowEditModal(false);
            setEditingFormat(null);
          }}
        />
      )}
    </div>
  );
}