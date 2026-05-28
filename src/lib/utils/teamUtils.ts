// lib/utils/teamUtils.ts
// Utility functions for team management

/**
 * Generates a unique placeholder name from a UUID
 * Example: "ed4e2927-3db9-4fc3-b8cc-7105bcefb317" → "User ed4e"
 */
export function generatePlaceholderName(id: string): string {
  // Take first 4 characters of the UUID
  const shortId = id.slice(0, 4);
  return `User ${shortId}`;
}

/**
 * Gets display name for a user, with fallback to placeholder
 */
export function getDisplayName(fullName: string | null | undefined, id: string): string {
  if (fullName && fullName.trim()) {
    return fullName.trim();
  }
  return generatePlaceholderName(id);
}

/**
 * Gets initials from a name for avatar
 * Example: "John Doe" → "JD", "User ed4e" → "U"
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase();
}
