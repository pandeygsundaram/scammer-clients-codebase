"use client";

import type { StripboardDay } from "@/store/useStripBoardStore";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import CallSheetHeader from "@/components/schedule/stripboard/CallSheetHeader";
import CallSheetFooter from "@/components/schedule/stripboard/CallSheetFooter";
import CallSheetSuccessView from "@/components/schedule/stripboard/CallSheetSuccessView";
import CallSheetPublishLoader from "@/components/schedule/stripboard/CallSheetPublishLoader";
import CallSheetDocument from "./call-sheet-overlay/components/CallSheetDocument";
import CallSheetOverlayDialogs from "./call-sheet-overlay/components/CallSheetOverlayDialogs";
import { useCallSheetPreview } from "./call-sheet-overlay/hooks/useCallSheetPreview";
import { useLazyCallSheetLookups } from "./call-sheet-overlay/hooks/useLazyCallSheetLookups";
import { useCallSheetNavigation } from "./call-sheet-overlay/hooks/useCallSheetNavigation";
import { useCallSheetHeaderState } from "./call-sheet-overlay/hooks/useCallSheetHeaderState";
import { useCallSheetCastController } from "./call-sheet-overlay/hooks/useCallSheetCastController";
import { useCallSheetCrewController } from "./call-sheet-overlay/hooks/useCallSheetCrewController";
import { useCallSheetLocationController } from "./call-sheet-overlay/hooks/useCallSheetLocationController";
import { useCallSheetDepartmentsController } from "./call-sheet-overlay/hooks/useCallSheetDepartmentsController";
import { useCallSheetNotesController } from "./call-sheet-overlay/hooks/useCallSheetNotesController";
import { useCallSheetActions } from "./call-sheet-overlay/hooks/useCallSheetActions";

interface Props {
  day: StripboardDay;
  dayIndex: number;
  totalDays: number;
  onClose: () => void;
  onPublish: () => void;
  onPrev: () => void;
  onNext: () => void;
  showSuccessOnPublished?: boolean;
}

export default function CallSheetOverlay({
  day,
  dayIndex,
  totalDays,
  onClose,
  onPrev,
  onNext,
  showSuccessOnPublished = true,
}: Props) {
  const movieId = useSelectedMovieId();
  const {
    activeStripboardId,
    stripboardMasters,
    breakdownScenes,
    screenplays,
    timelineShootingDays,
    publishDay,
    publishStripboard,
    switchSceneCallSheet,
    fetchBreakdownScenes,
  } = useStripBoardStore();

  const currentDay =
    stripboardMasters
      .find((master) => master.id === activeStripboardId)
      ?.stripboard.find((stripDay) => stripDay.id === day.id) ??
    timelineShootingDays.find((stripDay) => stripDay.id === day.id) ??
    day;

  const cached = useStripBoardStore.getState().callSheetForms[currentDay.id];

  const preview = useCallSheetPreview({
    activeStripboardId,
    dayId: currentDay.id,
    callSheetCount: currentDay.call_sheets.length,
  });

  const navigation = useCallSheetNavigation({
    currentDay,
    fallbackCallSheets: day.call_sheets,
    previewDay: preview.previewDay,
    switchSceneCallSheet,
    refreshPreviewDay: preview.refreshPreviewDay,
  });

  const header = useCallSheetHeaderState({
    currentDay,
    cached,
    activePreviewCallSheet: navigation.activePreviewCallSheet,
    activeCallSheet: navigation.activeCallSheet,
  });

  const lookups = useLazyCallSheetLookups();

  const cast = useCallSheetCastController({
    activeCallSheetId: navigation.activeCallSheetId,
    activeGeneralCall: header.activeGeneralCall,
    activePreviewCallSheet: navigation.activePreviewCallSheet,
    currentDay,
    breakdownScenes,
    apiCastElements: lookups.castElements,
    loadCastElements: lookups.loadCastElements,
    refreshPreviewDay: preview.refreshPreviewDay,
  });

  const crew = useCallSheetCrewController({
    activeCallSheetId: navigation.activeCallSheetId,
    activeGeneralCall: header.activeGeneralCall,
    activePreviewCallSheet: navigation.activePreviewCallSheet,
    loadCrewElements: lookups.loadCrewElements,
    refreshPreviewDay: preview.refreshPreviewDay,
    refreshBreakdownScenes: async () => {
      const screenplayId = screenplays[0]?.id;
      if (!screenplayId) return;

      await fetchBreakdownScenes(
        screenplayId,
        activeStripboardId ?? undefined,
      );
    },
  });

  const location = useCallSheetLocationController({
    activeCallSheetId: navigation.activeCallSheetId,
    activePreviewCallSheet: navigation.activePreviewCallSheet,
    cached,
    fetchLatestPreviewDay: preview.fetchLatestPreviewDay,
    setPreviewDay: preview.setPreviewDay,
    refreshPreviewDay: preview.refreshPreviewDay,
  });

  const departments = useCallSheetDepartmentsController({
    activeCallSheetId: navigation.activeCallSheetId,
    activePreviewCallSheet: navigation.activePreviewCallSheet,
    departmentOptions: lookups.departmentOptions,
    loadDepartmentOptions: lookups.loadDepartmentOptions,
    refreshPreviewDay: preview.refreshPreviewDay,
  });

  const notes = useCallSheetNotesController({
    activeCallSheetId: navigation.activeCallSheetId,
    activePreviewCallSheet: navigation.activePreviewCallSheet,
    cached,
    refreshPreviewDay: preview.refreshPreviewDay,
  });

  const actions = useCallSheetActions({
    currentDay,
    activeStripboardId,
    activeCallSheetId: navigation.activeCallSheetId,
    castRows: cast.rows,
    crewRows: crew.rows,
    departmentCards: departments.cards,
    generalNotes: notes.notes,
    lunchStart: header.lunchStart,
    lunchEnd: header.lunchEnd,
    showSuccessOnPublished,
    publishDay,
    publishStripboard,
  });

  return (
    <div className="fixed inset-0 z-50 flex h-screen">
      <div className="flex-1 bg-black/40 h-full" onClick={onClose} />

      <div className="w-full sm:max-w-[1000px] h-full bg-[#F9FAFB] flex flex-col text-gray-900 border-l border-gray-200 shadow-2xl overflow-hidden relative">
        {actions.published ? (
          <CallSheetSuccessView
            day={currentDay}
            dayIndex={dayIndex}
            castCount={cast.rows.length}
            crewCount={crew.rows.length}
            activeGeneralCall={header.activeGeneralCall}
            location={location.location}
            totalPages={actions.totalPages}
            enabledBlocks={navigation.callSheetOptions}
            sceneCSMap={navigation.sceneCallSheetIdMap}
            otherDays={
              stripboardMasters
                .find((master) => master.id === activeStripboardId)
                ?.stripboard.filter((stripDay) => stripDay.id !== currentDay.id) ??
              []
            }
            onClose={onClose}
            onDownloadPDF={actions.downloadPDF}
          />
        ) : (
          <>
            <CallSheetHeader
              date={currentDay.date}
              dayIndex={dayIndex}
              totalDays={totalDays}
              onClose={onClose}
              onPrev={onPrev}
              onNext={onNext}
            />

            <div className="flex-1 min-h-0 overflow-y-auto p-6 bg-gray-100 flex justify-center items-start">
              <CallSheetDocument
                currentDay={currentDay}
                dayIndex={dayIndex}
                navigation={navigation}
                header={header}
                location={location}
                cast={cast}
                crew={crew}
                notes={notes}
                departments={departments}
                crewElementGroups={lookups.crewElementGroups}
                onRentalsChanged={preview.refreshPreviewDay}
              />
            </div>

            <CallSheetOverlayDialogs
              movieId={movieId}
              cast={cast}
              crew={crew}
              location={location}
            />

            <CallSheetFooter
              canPublish={cast.rows.length > 0 || crew.rows.length > 0}
              publishing={actions.publishing}
              onClose={onClose}
              onPublish={actions.publish}
            />
          </>
        )}
      </div>

      {actions.publishing && (
        <CallSheetPublishLoader
          stage={actions.publishStage}
          dayNumber={currentDay.day}
        />
      )}
    </div>
  );
}