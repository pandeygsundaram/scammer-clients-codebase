/**
 * Detect a catalogue "Other" option by its display name rather than a
 * hardcoded id, so the reveal-a-free-text-input behaviour keeps working across
 * seeds/environments and for any label variant ("Other", "Others", "Other
 * Department", "Other Sub-department", ...).
 *
 * Shared by both the crew (department / sub-department) and cast (role
 * category) audition forms.
 *
 * Word-boundary anchored so it matches the standalone word "other[s]" but not
 * substrings like "Mother" or "Brother".
 */
export const OTHER_OPTION_REGEX = /\bothers?\b/i;

export const isOtherOption = (name?: string | null): boolean =>
  !!name && OTHER_OPTION_REGEX.test(name);
