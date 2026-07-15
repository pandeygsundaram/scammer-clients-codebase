/**
 * The project modules a collaborator can be granted access to. `key` is the
 * Django content_type model name the collaboration API expects; `label` is the
 * producer menu name shown in the invite composer's scope checkboxes.
 *
 * Parent scope for all of these is the movie (`related_content_type: "movie"`).
 */
export const COLLAB_PARENT_CONTENT_TYPE = "movie";

export const COLLAB_SCOPES = [
  { key: "screenplay", label: "Scripting" },
  { key: "breakdown", label: "Breakdown" },
  { key: "budget", label: "Budget" },
  { key: "schedule", label: "Schedule" },
  { key: "auditionprojectsetup", label: "Audition" },
  { key: "callsheet", label: "Booking & Callsheet" },
  { key: "invoice", label: "Payment & Invoice" },
] as const;

export type CollabScopeKey = (typeof COLLAB_SCOPES)[number]["key"];
