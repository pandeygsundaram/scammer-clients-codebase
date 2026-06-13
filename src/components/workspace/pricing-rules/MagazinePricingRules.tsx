"use client";

import { AlertTriangle, CalendarDays, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";


import type { MagazinePricingRulesProps } from "./pricing.types";
import { EditionSchedulePricingSection } from "./editionScheduleTable/EditionSchedulePricingSection";
import { SpecialIssueSurchargesSection } from "./specialIssueSurcharges/SpecialIssueSurchargesSection";
import { PublicationFrequencySection } from "./publicationFrequency/PublicationFrequencySection";
import { SectionHeader } from "./MagazineSharedComponents";
import { useEditionSchedulePricing, useSpecialIssueSurcharges } from "./useMagazinePricingRules";
import { useEffect } from "react";


export function MagazinePricingRules({
  agencyReady = true,
  publicationData
}: MagazinePricingRulesProps) {


const editionSchedulePricing = useEditionSchedulePricing();

const specialIssueSurcharges = useSpecialIssueSurcharges();

  // if (!agencyReady) {
  //   return (
  //     <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
  //       <CalendarDays size={32} className="text-slate-300 mx-auto mb-3" />
  //       <p className="text-slate-700 font-medium mb-1">
  //         Publication Profile Required
  //       </p>
  //       <p className="text-sm text-slate-400 max-w-sm mx-auto">
  //         Complete your magazine publication profile first. Edition pricing will
  //         be available once your publication details are saved.
  //       </p>
  //     </div>
  //   );
  // }

  if (editionSchedulePricing.loadError && !editionSchedulePricing.isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
        <AlertTriangle size={32} className="text-red-400 mx-auto mb-3" />
        <p className="text-slate-700 font-medium mb-1">
          Failed to load pricing data
        </p>
        <p className="text-sm text-slate-400 mb-5">
          {editionSchedulePricing.loadError}
        </p>
        <Button
          onClick={editionSchedulePricing.refresh}
          variant="outline"
          className="h-9 border-slate-200 text-slate-600 hover:border-[#4880FF] hover:text-[#4880FF]"
        >
          <RefreshCw size={14} className="mr-1.5" /> Try Again
        </Button>
      </div>
    );
  }



  return (
    <div className="space-y-5">
      <div className=" bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <SectionHeader
          title="Duration Type"
          subtitle="Select the magazine's publication frequency — this generates the issue schedule with dates and multipliers"
        />
        <PublicationFrequencySection
          durationType={publicationData?.schedule ?? null}
          
        />

        <EditionSchedulePricingSection
          durationType={publicationData?.schedule ?? null}
          isLoading={editionSchedulePricing.isLoading}
          isLoadingExpired={editionSchedulePricing.isLoadingExpired}
          upcomingEntries={editionSchedulePricing.upcomingEntries}
          expiredEntries={editionSchedulePricing.expiredEntries}
          deadlineDays={editionSchedulePricing.deadlineDays}
          isSavingDeadline={editionSchedulePricing.isSavingDeadline}
          hasDeadlineConfig={Boolean(editionSchedulePricing.deadlineConfig)}
          addForm={editionSchedulePricing.addForm}
          isAdding={editionSchedulePricing.isAdding}
          editState={editionSchedulePricing.editState}
          deletingId={editionSchedulePricing.deletingId}
          togglingId={editionSchedulePricing.togglingId}
          isSavingEdit={editionSchedulePricing.isSavingEdit}
          getDeadlineInfo={editionSchedulePricing.getDeadlineInfo}
          onDeadlineDaysChange={editionSchedulePricing.handleDeadlineDaysChange}
          onAddFormChange={editionSchedulePricing.setAddForm}
          onAddEntry={editionSchedulePricing.handleAddEntry}
          onEditStateChange={editionSchedulePricing.setEditState}
          onStartEdit={editionSchedulePricing.handleStartEdit}
          onCancelEdit={editionSchedulePricing.handleCancelEdit}
          onSaveEdit={editionSchedulePricing.handleSaveEdit}
          onDelete={editionSchedulePricing.handleDelete}
          onToggleActive={editionSchedulePricing.handleToggleActive}
          onRefresh={editionSchedulePricing.refresh}
        />


      </div>
              <SpecialIssueSurchargesSection
          surcharges={specialIssueSurcharges.surcharges}
          form={specialIssueSurcharges.surchargeForm}
          onFormChange={specialIssueSurcharges.setSurchargeForm}
          onAddSurcharge={specialIssueSurcharges.handleAddSurcharge}
          onDeleteSurcharge={specialIssueSurcharges.handleDeleteSurcharge}
          onToggleSurcharge={specialIssueSurcharges.handleToggleSurcharge}

  onEditSurcharge={specialIssueSurcharges.handleEditSurcharge}
  editingSurchargeId={specialIssueSurcharges.editingSurchargeId}
  savingSurcharge={specialIssueSurcharges.savingSurcharge}
        />
    </div>
  );
}
