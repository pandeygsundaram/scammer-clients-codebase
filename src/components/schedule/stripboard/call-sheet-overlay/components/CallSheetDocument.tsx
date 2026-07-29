"use client";

import type { StripboardDay } from "@/store/useStripBoardStore";
import CastCallTimesTable from "@/components/schedule/stripboard/CastCallTimesTable";
import CrewCallTimesTable from "@/components/schedule/stripboard/CrewCallTimesTable";
import CallSheetRentalEquipment from "@/components/schedule/stripboard/CallSheetRentalEquipment";
import { callSheetTableSectionClass } from "@/components/schedule/stripboard/callSheetUtils";
import CallSheetOverviewHeader from "./CallSheetOverviewHeader";
import CallSheetLocationsSection from "./CallSheetLocationsSection";
import ImportCastCrewActions from "./ImportCastCrewActions";
import ShootingScheduleSection from "./ShootingScheduleSection";
import GeneralNotesSection from "./GeneralNotesSection";
import DepartmentRequirementsSection from "./DepartmentRequirementsSection";
import type { CrewElementGroup } from "../types";
import type { CallSheetNavigationController } from "../hooks/useCallSheetNavigation";
import type { CallSheetHeaderController } from "../hooks/useCallSheetHeaderState";
import type { CallSheetLocationController } from "../hooks/useCallSheetLocationController";
import type { CallSheetCastController } from "../hooks/useCallSheetCastController";
import type { CallSheetCrewController } from "../hooks/useCallSheetCrewController";
import type { CallSheetNotesController } from "../hooks/useCallSheetNotesController";
import type { CallSheetDepartmentsController } from "../hooks/useCallSheetDepartmentsController";
import { isRealCallSheet } from "../utils";

interface CallSheetDocumentProps {
  currentDay: StripboardDay;
  dayIndex: number;
  navigation: CallSheetNavigationController;
  header: CallSheetHeaderController;
  location: CallSheetLocationController;
  cast: CallSheetCastController;
  crew: CallSheetCrewController;
  notes: CallSheetNotesController;
  departments: CallSheetDepartmentsController;
  crewElementGroups: CrewElementGroup[];
  onRentalsChanged: () => Promise<any>;
}

export default function CallSheetDocument({
  currentDay,
  dayIndex,
  navigation,
  header,
  location,
  cast,
  crew,
  notes,
  departments,
  crewElementGroups,
  onRentalsChanged,
}: CallSheetDocumentProps) {
  const activeCallSheetId = navigation.activeCallSheetId;

  return (
    <div className="w-full  bg-white shadow-2xl p-6 min-h-[1000px] border border-gray-200 text-gray-900 relative">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900" />

      <CallSheetOverviewHeader
        callSheetOptions={navigation.callSheetOptions}
        activeCallSheetId={
          navigation.activeCallSheet?.id ?? navigation.activeCallSheetId
        }
        activeCallSheetName={navigation.activeCallSheet?.name ?? "Regular"}
        activeGeneralCall={header.activeGeneralCall}
        activeEstWrap={header.activeEstWrap}
        dayIndex={dayIndex}
        dateLabel={header.dateLabel}
        productionName={header.productionName}
        movieTitle={header.movieTitle}
        directorName={header.directorName}
        producerName={header.producerName}
        readyToShoot={header.readyToShoot}
        lunchStart={header.lunchStart}
        lunchEnd={header.lunchEnd}
        onActiveCallSheetChange={(id) => {
          cast.closeElementPicker();
          crew.closeElementPicker();
          navigation.setActiveCallSheetId(id);
        }}
        onDirectorNameChange={header.setDirectorName}
        onProducerNameChange={header.setProducerName}
        onGeneralCallChange={header.setGeneralCall}
        onReadyToShootChange={header.setReadyToShoot}
        onEstWrapChange={header.setEstWrap}
        getCallSheetTimeLabel={navigation.callSheetTimeLabel}
      />

      <CallSheetLocationsSection
        locations={location.locations}
        location={location.location}
        locationDetail={location.locationDetail}
        locationLink={location.locationLink}
        onAddAddress={location.openNewLocation}
        onEditFallbackAddress={location.openFallbackLocation}
        onResetFallbackAddress={location.resetAddress}
        onEditLocation={location.openExistingLocation}
        onDeleteLocation={location.deleteLocation}
      />

      <ImportCastCrewActions
        onOpenBudget={() => cast.setBudgetPickerOpen(true)}
        onOpenTalent={() => cast.setTalentPickerOpen(true)}
      />

      <ShootingScheduleSection
        placements={navigation.activeScenePlacements}
        activeSceneCount={navigation.activeSceneCount}
        otherSceneCount={navigation.otherSceneCount}
        inactiveCallSheets={navigation.inactiveCallSheetOptions}
        totalCallSheets={navigation.callSheetOptions.length}
        switchMenuPlacementId={navigation.switchMenuPlacementId}
        onSwitchClick={navigation.handleSwitchClick}
        onSwitchScene={navigation.switchScene}
      />

      <div className={callSheetTableSectionClass}>
        <CastCallTimesTable
          rows={cast.rows}
          elements={cast.elements}
          elementOpen={cast.elementOpen}
          elementSearch={cast.elementSearch}
          onToggleElementOpen={cast.toggleElementPicker}
          onCloseElement={cast.closeElementPicker}
          onElementSearchChange={cast.setElementSearch}
          onAddElement={cast.addElement}
          onRemoveElement={cast.removeElement}
          onAddRow={cast.addRow}
          onRemoveRow={cast.removeRow}
          onUpdateRow={cast.updateRow}
          onOpenNote={cast.setNoteRowId}
          onOpenArtistPicker={cast.openArtistPicker}
        />
      </div>

      <div className={callSheetTableSectionClass}>
        <CrewCallTimesTable
          rows={crew.rows}
          elementGroups={crewElementGroups}
          elementOpen={crew.elementOpen}
          elementSearch={crew.elementSearch}
          onToggleElementOpen={crew.toggleElementPicker}
          onCloseElement={crew.closeElementPicker}
          onElementSearchChange={crew.setElementSearch}
          onAddElement={crew.addElement}
          onRemoveElement={crew.removeElement}
          onAddRow={crew.addRow}
          onRemoveRow={crew.removeRow}
          onUpdateRow={crew.updateRow}
          onOpenNote={crew.setNoteRowId}
        />
      </div>

      <div className={callSheetTableSectionClass}>
        <CallSheetRentalEquipment
          dayId={currentDay.id}
          callSheetId={
            isRealCallSheet(activeCallSheetId) ? activeCallSheetId : undefined
          }
          serverRentals={
            navigation.activePreviewCallSheet?.rental_equipment ?? []
          }
          onRentalsChanged={onRentalsChanged}
        />
      </div>

      <GeneralNotesSection
        notes={notes.notes}
        attachments={notes.attachments}
        onAttach={notes.attachFiles}
        onDeleteAttachment={notes.deleteAttachment}
        onNotesChange={notes.updateNotes}
      />

      <DepartmentRequirementsSection
        cards={departments.cards}
        departmentOptions={departments.departmentOptions}
        addingDepartment={departments.addingDepartment}
        pickerOpen={departments.pickerOpen}
        search={departments.search}
        onAddDepartment={departments.startAddingDepartment}
        onCancelAdding={departments.cancelAddingDepartment}
        onTogglePicker={departments.togglePicker}
        onClosePicker={departments.closePicker}
        onSearchChange={departments.setSearch}
        onSelectDepartment={departments.selectDepartment}
        onRemoveDepartmentByName={departments.removeDepartmentByName}
        onUpdateName={departments.updateName}
        onUpdateDescription={departments.updateDescription}
        onRemoveDepartment={departments.removeDepartment}
        onAttachFiles={departments.attachFiles}
        onDeleteAttachment={departments.deleteAttachment}
      />
    </div>
  );
}