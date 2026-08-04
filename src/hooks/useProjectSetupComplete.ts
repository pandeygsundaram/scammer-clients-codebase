"use client";

import { useAuditionStore } from "@/store/useAuditionStore";
import { isProjectSetupComplete } from "@/features/audition/lib/utils/projectSetup";

/**
 * Has the audition Project Setup actually been completed?
 *
 * Completion is derived from the same ten fields (via the same normalization)
 * that the Project Setup screen counts in its "N / 10 fields completed" header,
 * so the audition gate and the screen never disagree. See
 * `@/features/audition/lib/utils/projectSetup` for the details and the reason
 * `selectedMovie.is_completed` must not be used here.
 */
export { isProjectSetupComplete };

/**
 * Resolve setup-completeness for the currently-selected project.
 */
export function useProjectSetupComplete(): boolean {
  const { selectedMovie } = useAuditionStore();
  return isProjectSetupComplete(selectedMovie);
}
