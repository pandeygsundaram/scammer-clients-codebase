'use client';

import React, { useState } from 'react';
import { Plus, Sparkles, Eye } from 'lucide-react';
import { referenceAdFormats, AdFormat } from '../vehicleData';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AddAdFormatInline, NewAdFormatData } from './AddAdFormatInline';
import { useToast } from '@/hooks/use-toast';

interface Step2AdFormatsProps {
  addedFormats: AdFormat[];
  onAddFormat: (format: AdFormat) => void;
  onRemoveFormat: (formatId: string) => void;
}

export function Step2AdFormats({
  addedFormats,
  onAddFormat,
  onRemoveFormat,
}: Step2AdFormatsProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();
  
  const isFormatAdded = (formatId: string) => addedFormats.some(f => f.id === formatId);

  const handleSaveFormat = (data: NewAdFormatData) => {
    const totalArea = 
      (data.hoodEnabled ? data.hoodWidth * data.hoodHeight : 0) +
      (data.backEnabled ? data.backWidth * data.backHeight : 0) +
      (data.sideEnabled ? data.sideWidth * data.sideHeight * 2 : 0);

    const newFormat: AdFormat = {
      id: `custom-${Date.now()}`,
      name: data.title || 'Custom Format',
      description: data.description,
      displayArea: data.adSpaceName || 'Custom',
      totalArea: `${totalArea.toFixed(2)} Sqft`,
      lighting: data.vehicleDetails.find(d => d.label.toLowerCase().includes('light'))?.value || 'Non-illuminated',
      dimensions: {
        hood: data.hoodEnabled ? `${data.hoodWidth}' x ${data.hoodHeight}'` : undefined,
        back: data.backEnabled ? `${data.backWidth}' x ${data.backHeight}'` : undefined,
        side: data.sideEnabled ? `${data.sideWidth}' x ${data.sideHeight}'` : undefined,
      },
      dailyRate: data.costPerDay,
      setupFee: data.installationEnabled ? `₹${data.installationCharge}` : 'Free',
      gst: data.gstEnabled ? `${data.gstPercent}%` : 'N/A',
    };
    
    onAddFormat(newFormat);
    setShowAddForm(false);
    
    toast({
      title: 'Format Added Successfully',
      description: `${data.title || 'New format'} has been added to your vehicle.`,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Main Grid Layout */}
      {!showAddForm && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Reference Ad Formats */}
          <div className="form-section h-fit">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Reference Ad Formats</h2>
                <p className="text-muted-foreground text-sm">Select a reference to start</p>
              </div>
              <Button variant="outline" size="sm">References</Button>
            </div>

            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                {referenceAdFormats.map((format) => {
                  const isAdded = isFormatAdded(format.id);
                  return (
                    <div
                      key={format.id}
                      className={`p-4 border rounded-lg transition-all ${
                        isAdded ? 'border-success/30 bg-success-muted' : 'border-border hover:border-muted-foreground/30'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-medium text-foreground">{format.name}</h3>
                        {isAdded ? (
                          <span className="badge-added">Added</span>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              onAddFormat(format);
                              toast({
                                title: 'Format Added',
                                description: `${format.name} has been added successfully.`,
                              });
                            }}
                            className="text-primary hover:text-primary"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Display Area</p>
                          <p className="text-foreground">{format.displayArea}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs uppercase">Total Area</p>
                          <p className="text-primary font-medium">{format.totalArea}</p>
                        </div>
                      </div>
                      <div className="mt-2">
                        <p className="text-muted-foreground text-xs uppercase">Lighting</p>
                        <p className="text-foreground text-sm">{format.lighting}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Added Ad Formats */}
          <div className="space-y-6">
            <div className="form-section">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Added Ad Formats</h2>
                  <p className="text-muted-foreground text-sm">Manage your fleet formats</p>
                </div>
                <Button 
                  size="sm" 
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                  onClick={() => setShowAddForm(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add New
                </Button>
              </div>

              <ScrollArea className="h-[250px] pr-4">
                {addedFormats.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                      <Sparkles className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">No formats added yet</p>
                    <p className="text-sm text-muted-foreground">Select from reference formats to get started</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {addedFormats.map((format) => (
                      <div key={format.id} className="p-4 border border-border rounded-lg">
                        <h3 className="font-medium text-foreground mb-2">{format.name}</h3>
                        {format.description && (
                          <p className="text-sm text-muted-foreground mb-3">{format.description}</p>
                        )}
                        <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                          <div>
                            <p className="text-muted-foreground text-xs uppercase">Dimensions</p>
                            {format.dimensions ? (
                              <div className="text-foreground">
                                {format.dimensions.hood && <p>Hood: <span className="text-primary">{format.dimensions.hood}</span></p>}
                                {format.dimensions.back && <p>Back: <span className="text-primary">{format.dimensions.back}</span></p>}
                                {format.dimensions.side && <p>Side: <span className="text-primary">{format.dimensions.side}</span></p>}
                              </div>
                            ) : (
                              <p className="text-foreground">-</p>
                            )}
                          </div>
                          <div>
                            <p className="text-muted-foreground text-xs uppercase">Total Area</p>
                            <p className="text-foreground flex items-center gap-1">
                              <span className="text-primary">⬡</span> {format.totalArea.replace('Sqft', 'sq ft')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-border">
                          <div>
                            <p className="text-muted-foreground text-xs uppercase">Daily Rate</p>
                            <p className="text-foreground font-medium">₹{format.dailyRate} /day</p>
                          </div>
                          <div className="text-right">
                            <p className="text-muted-foreground text-xs uppercase">Setup & Tax</p>
                            <p className="text-foreground text-sm">Install: <span className="font-medium">{format.setupFee}</span></p>
                            <p className="text-foreground text-sm">GST: {format.gst}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>

            {/* Live Preview */}
            <div className="form-section">
              <div className="flex items-center gap-2 mb-4">
                <Eye className="w-5 h-5 text-primary" />
                <div>
                  <h3 className="font-medium text-foreground">Live Preview</h3>
                  <p className="text-sm text-muted-foreground">Updates in real-time</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-muted/50 to-muted border border-dashed border-border rounded-lg p-8 flex flex-col items-center justify-center min-h-[200px]">
                <div className="w-16 h-16 bg-muted rounded-xl flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="font-medium text-foreground">Preview Canvas</p>
                <p className="text-sm text-muted-foreground text-center">
                  Select an ad format or create a<br />new one to see it visualized here.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Ad Format Inline Section */}
      {showAddForm && (
        <AddAdFormatInline
          onCancel={() => setShowAddForm(false)}
          onSave={handleSaveFormat}
        />
      )}
    </div>
  );
}