/**
 * Shared color palette for screenplay-level project colors.
 *
 * Used by:
 *   - Create Screenplay modal (Scripting tab)
 *   - Future: revision rename (already accepts `color?`), screenplay
 *     list cards, any other "project chip" UI.
 *
 * Order matters — the first entry is the default selection (per design:
 * "if null on edit, choose the first one in the list").
 */
export const PROJECT_COLORS = [
  { id: "red", value: "#EF4444", name: "Red" },
  { id: "orange", value: "#F97316", name: "Orange" },
  { id: "yellow", value: "#EAB308", name: "Yellow" },
  { id: "green", value: "#84CC16", name: "Green" },
  { id: "teal", value: "#14B8A6", name: "Teal" },
  { id: "cyan", value: "#06B6D4", name: "Cyan" },
  { id: "blue", value: "#3B82F6", name: "Blue" },
  { id: "indigo", value: "#6366F1", name: "Indigo" },
  { id: "purple", value: "#8B5CF6", name: "Purple" },
  { id: "pink", value: "#EC4899", name: "Pink" },
] as const;

export type ProjectColor = (typeof PROJECT_COLORS)[number]["value"];

/**
 * First entry of the palette. Use as the new-screenplay default and
 * as the edit-screen fallback when the stored color is null.
 */
export const DEFAULT_PROJECT_COLOR: ProjectColor = PROJECT_COLORS[0].value;

/**
 * Helper — resolve a stored color string to a known palette entry,
 * falling back to the first color when the input is null/unknown.
 * Use this in any list/card that shows project color.
 */
export function resolveProjectColor(
  stored: string | null | undefined,
): ProjectColor {
  if (!stored) return DEFAULT_PROJECT_COLOR;
  const match = PROJECT_COLORS.find(
    (c) => c.value.toLowerCase() === stored.toLowerCase(),
  );
  return (match?.value ?? DEFAULT_PROJECT_COLOR) as ProjectColor;
}
