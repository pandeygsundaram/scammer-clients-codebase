"use client";

import TalentBudgetPicker from "@/components/schedule/stripboard/TalentBudgetPicker";
import AddLocationDialog from "@/components/schedule/stripboard/AddLocationDialog";
import CallSheetNoteDialog from "@/components/schedule/stripboard/CallSheetNoteDialog";
import type { CallSheetCastController } from "../hooks/useCallSheetCastController";
import type { CallSheetCrewController } from "../hooks/useCallSheetCrewController";
import type { CallSheetLocationController } from "../hooks/useCallSheetLocationController";

interface CallSheetOverlayDialogsProps {
  movieId?: string | null;
  cast: CallSheetCastController;
  crew: CallSheetCrewController;
  location: CallSheetLocationController;
}

export default function CallSheetOverlayDialogs({
  movieId,
  cast,
  crew,
  location,
}: CallSheetOverlayDialogsProps) {
  return (
    <>
      {cast.talentPickerOpen && (
        <TalentBudgetPicker
          open
          mode="talent"
          onClose={() => cast.setTalentPickerOpen(false)}
          onConfirm={cast.addPickedTalents}
        />
      )}

      {cast.budgetPickerOpen && (
        <TalentBudgetPicker
          open
          mode="budget"
          movieId={movieId}
          onClose={() => cast.setBudgetPickerOpen(false)}
          onConfirm={cast.addFromBudget}
        />
      )}

      {location.modalOpen && (
        <AddLocationDialog
          draft={location.draft}
          onDraftChange={location.setDraft}
          onClose={location.closeModal}
          onSave={location.saveDraft}
          saving={location.saving}
        />
      )}

      {cast.activeNoteRow && (
        <CallSheetNoteDialog
          key={`cast-note-${cast.activeNoteRow.id}`}
          eyebrow="Cast Note"
          title={`${cast.activeNoteRow.character || "Role"} - ${
            cast.activeNoteRow.artist || "New Artist"
          }`}
          note={cast.notes[cast.activeNoteRow.id] ?? ""}
          onSave={cast.updateNote}
          onClose={() => cast.setNoteRowId(null)}
        />
      )}

      {crew.activeNoteRow && (
        <CallSheetNoteDialog
          key={`crew-note-${crew.activeNoteRow.id}`}
          eyebrow="Crew Note"
          title={`${crew.activeNoteRow.role || "Role"} - ${
            crew.activeNoteRow.name || "Crew Member"
          }`}
          note={crew.notes[crew.activeNoteRow.id] ?? ""}
          onSave={crew.updateNote}
          onClose={() => crew.setNoteRowId(null)}
        />
      )}
    </>
  );
}