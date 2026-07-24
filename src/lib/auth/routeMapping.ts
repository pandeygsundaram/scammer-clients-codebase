// lib/auth/routeMapping.ts

/**
 
 */
export function normaliseAccountType(raw: string | undefined | null): string {
  if (!raw) return "default";
  const lower = raw.toLowerCase().trim();

  if (lower.includes("marketing") || lower.includes("publicity"))
    return "agency";
  if (lower.includes("cast") && lower.includes("crew")) return "cast-crew";
  if (lower.includes("producer")) return "producer";
  if (lower.includes("content") && lower.includes("acquisition"))
    return "content-acquisition";
  if (lower.includes("production")) return "production";
  if (lower.includes("movie") && lower.includes("network"))
    return "movie-network";
  if (lower.includes("rental")) return "rentals";

  return "default";
}


export function getHomeRoute(
  accountTypeKey: string,
  firstServiceName?: string
): string {
  switch (accountTypeKey) {
    case "agency":
      // Try to derive a service-specific route
      if (firstServiceName) {
        const serviceRoute = getAgencyServiceRoute(firstServiceName);
        if (serviceRoute) return serviceRoute;
      }
      return "/marketing/overview";

    case "cast-crew":
      return "/cast-crew/settings";

    case "producer":
      return "/";

    case "content-acquisition":
      return "/";

    case "production":
      return "/";

    case "movie-network":
      return "/";

    case "rentals":
      return "/rental/overview";

    default:
      return "/";
  }
}

/**
 * Map a marketing/agency service name to its inventory route.
 * Mirrors the logic already in userProfile.ts → getInventoryRoutesForServices.
 */
export function getAgencyServiceRoute(serviceName: string): string | null {
  const map: Record<string, string> = {
    "Print Media": "/marketing/newspaper",
    Newspapers: "/marketing/newspaper",
    Magazines: "/marketing/magazines",
    "Web Portal News": "/marketing/web-portal",
    "Broadcast Media": "/marketing/radio",
    Radio: "/marketing/radio",
    Television: "/marketing/tv",
    TV: "/marketing/tv",
    "Public Presence": "/marketing/public-presence",
    "Public Presence & SEO": "/marketing/public-presence",
    "Flex & Poster Printing": "/marketing/posters",
    "Transit Media": "/marketing/transit-media",
    "Social Media & Influencer": "/marketing/social-media",
    "OTT Streaming": "/marketing/ott",
    "Digital Paid Service": "/marketing/paid-ads",
    "Cinema Hall": "/marketing/cinema",
    Hoardings: "/marketing/hoardings",
  };

  return map[serviceName] ?? null;
}

/**
 * Derive the best post-login redirect from a full profile_data object
 * (the shape returned by /api/users/verify_login_otp/ and /api/users/me/).
 *
 * Priority:
 *  1. Saved cookie for this account type  (caller must pass it in)
 *  2. Account-type-specific home route
 *  3. Fallback "/"
 */
export function derivePostLoginRoute(
  profileData: {
    account_type?: Array<{ id: string; name: string }>;
    account_service?: Array<{ id: string; name: string }>;
  },
  savedCookieRoute?: string | null
): string {
  const rawAccountType = profileData?.account_type?.[0]?.name ?? "";
  const accountTypeKey = normaliseAccountType(rawAccountType);
  const firstService = profileData?.account_service?.[0]?.name;

  // 1. If we have a valid saved cookie for this account type, use it
  if (savedCookieRoute && isValidSavedRoute(savedCookieRoute, accountTypeKey)) {
    return savedCookieRoute;
  }

  // 2. Derive from account type + service
  return getHomeRoute(accountTypeKey, firstService);
}

/** Basic sanity check on a saved route */
function isValidSavedRoute(route: string, accountTypeKey: string): boolean {
  if (!route || !route.startsWith("/")) return false;

  // Don't restore auth / onboarding pages
  const excluded = ["/auth", "/login", "/onboarding"];
  if (excluded.some((e) => route.startsWith(e))) return false;

  // Agency routes must start with /marketing
  if (accountTypeKey === "agency" && !route.startsWith("/marketing"))
    return false;

  // Cast & Crew routes must start with /cast-crew
  if (accountTypeKey === "cast-crew" && !route.startsWith("/cast-crew"))
    return false;

  // Rental vendors must stay inside /rental
  if (accountTypeKey === "rentals" && !route.startsWith("/rental"))
    return false;

  return true;
}
