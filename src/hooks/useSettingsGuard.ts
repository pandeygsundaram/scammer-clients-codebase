// hooks/useSettingsGuard.ts
//
// Drop this into every /workspace/* page.  It runs once on mount, fetches the
// agency profile, and gates access:
//
//   settings NOT filled  →  /workspace/settings?next=<current-page>
//   settings filled but
//   publication profile
//   NOT filled           →  /workspace/publication-profile?next=<current-page>
//   both filled          →  returns { isReady: true }   page renders normally
//
// The profile is cached in sessionStorage for CACHE_TTL_MS so that moving
// between workspace tabs doesn't re-hit the API every time.  The cache is
// busted explicitly when SettingsView or PublicationProfilePage finish saving
// (they call invalidateProfileCache()).

'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { userAccountAPI, UserAccountData } from '@/lib/api/userAccountAPI';

// ── cache key & TTL ────────────────────────────────────────
const CACHE_KEY      = 'SETTINGS_GUARD_PROFILE';
const CACHE_TTL_MS   = 60_000; // 60 seconds

// ── what "settings filled" means ───────────────────────────
// These are the minimum fields the backend / onboarding expects.
// Mirrors the "Basic Info" + "Contact Info" completion rows in SettingsView.
function isSettingsFilled(p: UserAccountData): boolean {
  return !!(
    p.registered_name?.trim() &&
    p.city?.trim() &&
    p.address?.trim() &&
    p.contact_person_email?.trim() &&
    p.contact_person_phone?.trim()
  );
}

// ── what "publication profile filled" means ────────────────
// The agency listing / publication profile is considered filled when the
// backend has at least a brand_name + about_company (the two fields that
// appear on the public-facing publication profile page).
// If you have a dedicated "publication profile complete" flag from the
// backend in the future, swap this check out.
function isPublicationProfileFilled(p: UserAccountData): boolean {
  return !!(
    p.brand_name?.trim() &&
    p.about_company?.trim()
  );
}

// ── public cache-buster (call after save in Settings / PubProfile) ──
export function invalidateProfileCache(): void {
  sessionStorage.removeItem(CACHE_KEY);
}

// ── cached fetch ────────────────────────────────────────────
async function fetchProfileCached(): Promise<UserAccountData> {
  // try cache first
  const raw = sessionStorage.getItem(CACHE_KEY);
  if (raw) {
    try {
      const { data, ts } = JSON.parse(raw) as { data: UserAccountData; ts: number };
      if (Date.now() - ts < CACHE_TTL_MS) {
        console.log('[useSettingsGuard] cache hit');
        return data;
      }
    } catch { /* stale / corrupt — fall through */ }
  }

  // cache miss → hit the API
  console.log('[useSettingsGuard] cache miss — fetching profile');
  const profile = await userAccountAPI.getProfile();

  // store
  sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data: profile, ts: Date.now() }));
  return profile;
}

// ── the hook ────────────────────────────────────────────────
export function useSettingsGuard() {
  const router   = useRouter();
  const pathname = usePathname();

  const [isReady,   setIsReady]   = useState(false);   // true once checks pass
  const [isChecking, setIsChecking] = useState(true);  // false once the gate resolves

  // prevent double-fire in strict-mode dev
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    (async () => {
      try {
        const profile = await fetchProfileCached();
        console.log('[useSettingsGuard] fetched profile', profile);

        // ── gate 1: settings ──
        if (!isSettingsFilled(profile)) {
          console.log('[useSettingsGuard] settings NOT filled → /marketing/settings');
          router.replace(`/marketing/settings?next=${encodeURIComponent(pathname)}`);
          return;   // don't set isReady
        }

        // ── gate 2: publication profile ──
        if (!isPublicationProfileFilled(profile)) {
          console.log('[useSettingsGuard] publication profile NOT filled → /marketing/publication-profile');
          router.replace(`/marketing/publication-profile?next=${encodeURIComponent(pathname)}`);
          return;
        }

        // ── all good ──
        console.log('[useSettingsGuard] all checks passed');
        setIsReady(true);

      } catch (err) {
        // If the fetch itself fails (network, 401, etc.) let the page
        // render anyway — it will hit its own auth guard / error state.
        console.warn('[useSettingsGuard] profile fetch failed, allowing page to render', err);
        setIsReady(true);
      } finally {
        setIsChecking(false);
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // pathname is intentionally NOT a dep — we only gate once per mount.

  return { isReady, isChecking };
}
