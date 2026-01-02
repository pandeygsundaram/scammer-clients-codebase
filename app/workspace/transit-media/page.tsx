'use client';

import React, { useState } from 'react';
import { VehicleInventory, Vehicle } from '@/components/workspace/transit-media/VehicleInventory';
import { VehicleDetailModal } from '@/components/workspace/transit-media/VehicleDetailModal';
import { AddVehicleForm } from '@/components/workspace/transit-media/vehicle-form/AddVehicleForm';
import { SocialMediaSidebar } from '@/components/workspace/social-media/SocialMediaSidebar';
import { SocialMediaTopbar } from '@/components/workspace/social-media/SocialMediaTopbar';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

type View = 'inventory' | 'add-vehicle';

export default function TransitMediaPage() {
  const [activeSection, setActiveSection] = useState('transit-media');
  const [currentView, setCurrentView] = useState<View>('inventory');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
  };

  const handleViewVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
  };

  const handleCloseModal = () => {
    setSelectedVehicle(null);
  };

  const handleCreateNew = () => {
    setCurrentView('add-vehicle');
  };

  const handleBackToInventory = () => {
    setCurrentView('inventory');
  };

  const handleFormComplete = () => {
    setCurrentView('inventory');
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <SocialMediaSidebar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <SocialMediaTopbar />

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto px-6 py-8">
            {/* Breadcrumb */}
            {currentView === 'add-vehicle' && (
              <div className="mb-6">
                <Button
                  variant="ghost"
                  onClick={handleBackToInventory}
                  className="gap-2 mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Fleet
                </Button>
              </div>
            )}

            {currentView === 'inventory' ? (
              <VehicleInventory
                onCreateNew={handleCreateNew}
                onViewVehicle={handleViewVehicle}
              />
            ) : (
              <div>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-foreground">
                    Add New Vehicle
                  </h1>
                  <p className="text-muted-foreground">
                    Multi-step form to add vehicle to your fleet
                  </p>
                </div>
                <AddVehicleForm
                  onComplete={handleFormComplete}
                  onBack={handleBackToInventory}
                />
              </div>
            )}

            {/* Vehicle Detail Modal */}
            {selectedVehicle && (
              <VehicleDetailModal
                vehicle={selectedVehicle}
                onClose={handleCloseModal}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}