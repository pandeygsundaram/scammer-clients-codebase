type Props = {
  saving: boolean;
  isDirty: boolean;
  onDiscard: () => void;
  onSave: () => void;
};

export function SaveDiscardActionButton({
  saving,
  isDirty,
  onDiscard,
  onSave,
}: Props) {
  return (
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            disabled={!isDirty || saving}
            onClick={onDiscard}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 disabled:opacity-50"
          >
            Discard
          </button>

          <button
            type="button"
            disabled={!isDirty || saving}
            onClick={onSave}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
  );
}