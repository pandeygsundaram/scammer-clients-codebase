import { formatDistanceToNow } from "date-fns";

/**
 * Anchored UUID v1-v5 check. Shared across the cast-crew audition surfaces
 * so raw ids don't leak into user-facing text (city name inputs sometimes
 * carry the id directly when the backend hasn't hydrated the relation).
 */
export function isUuid(val: unknown): boolean {
  return (
    typeof val === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val)
  );
}

/**
 * Resolve a "city" value to a display name. Handles object shape, string
 * shape, and drops raw UUIDs (which the BE occasionally sends before its
 * relation resolver runs).
 */
export function getCityName(val: unknown): string {
  if (!val) return "";
  if (typeof val === "object") {
    const name = (val as { name?: string }).name;
    return typeof name === "string" ? name : "";
  }
  if (typeof val === "string" && !isUuid(val)) return val;
  return "";
}

/**
 * Compute a single location string for an audition role.
 *
 * Prefers the shooting city / address, falls back to the audition city /
 * address, and only renders the "shooting (Audition: X)" combined form
 * when the two are actually different. Deduplicates case-insensitively so
 * "Mumbai" + "mumbai" don't render twice.
 */
// Join a city and state into "City, State" (either part may be missing).
// getCityName is a generic name-extractor, so it works for state objects too.
function cityStateLabel(city: string, state: string): string {
  const c = String(city || "").trim();
  const s = String(state || "").trim();
  if (c && s) return `${c}, ${s}`;
  return c || s;
}

export function getRoleLocationLabel(
  role: any,
  fallback: string = "",
): string {
  const shootCity =
    getCityName(role?.city_shooting) || getCityName(role?.shooting_city);
  const shootState =
    getCityName(role?.state_shooting) || getCityName(role?.shooting_state);
  const shootAddr = typeof role?.shooting_address === "string" ? role.shooting_address : "";
  const cleanShoot = cityStateLabel(shootCity, shootState) || String(shootAddr).trim();

  const auditCity =
    getCityName(role?.city_audition) || getCityName(role?.audition_city);
  const auditState =
    getCityName(role?.state_audition) || getCityName(role?.audition_state);
  const auditAddr = typeof role?.audition_address === "string" ? role.audition_address : "";
  const cleanAudit = cityStateLabel(auditCity, auditState) || String(auditAddr).trim();

  if (cleanShoot && cleanAudit) {
    if (cleanShoot.toLowerCase() === cleanAudit.toLowerCase()) {
      return cleanShoot;
    }
    return `${cleanShoot} (Audition: ${cleanAudit})`;
  }
  return cleanShoot || cleanAudit || fallback;
}

/**
 * "3 days ago" for anything within a week, "Mar 12, 2026" for older dates,
 * empty string for missing / unparseable inputs. Never invents a fake
 * "Recently Posted" label - callers can render that themselves if they
 * want the placeholder.
 */
export function formatPostedRelative(dateString: string | null | undefined): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    const diffDays = Math.ceil(
      Math.abs(new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (diffDays > 7) {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return "";
  }
}

/**
 * Format a decimal string as an INR-grouped rupee amount. Returns null if
 * the input isn't a finite number so callers can render a placeholder
 * instead of "₹NaN".
 */
export function formatRupeeAmount(raw: string | number | null | undefined): string | null {
  if (raw == null || raw === "") return null;
  const n = typeof raw === "number" ? raw : parseFloat(String(raw));
  if (!Number.isFinite(n)) return null;
  return `₹${n.toLocaleString("en-IN")}`;
}
