"use client";

/**
 * UI-side entitlement gates. The backend enforces the same rules, so these are
 * purely so the user is told up front instead of after a failed request.
 */

import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useEntitlementChecks } from "@/hooks/useEntitlements";
import { upgradeRouteForRole } from "@/lib/middleware/roleMiddleware";

export function UpgradeLink({
  role,
  children = "Upgrade plan",
  className = "",
}: {
  role?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={upgradeRouteForRole(role ?? "")}
      className={`text-blue-600 font-medium hover:underline ${className}`}
    >
      {children}
    </Link>
  );
}

/**
 * Renders children only when the plan includes `feature`. Otherwise shows
 * `fallback`, or a small locked notice with an upgrade link.
 */
export function FeatureGate({
  feature,
  role,
  featureLabel,
  fallback,
  children,
}: {
  feature: string;
  role?: string;
  /** Name shown in the locked notice, e.g. "Workspace". */
  featureLabel?: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { loading, hasFeature } = useEntitlementChecks();

  // Don't flash a locked state while we are still finding out.
  if (loading) return null;
  if (hasFeature(feature)) return <>{children}</>;
  if (fallback !== undefined) return <>{fallback}</>;

  return (
    <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
      <Lock className="w-4 h-4 shrink-0 text-gray-400" />
      <span>
        {featureLabel ?? "This feature"} is not part of your plan.
      </span>
      <UpgradeLink role={role} />
    </div>
  );
}

/**
 * "18 of 25 used" style counter for a numeric plan limit. Renders nothing when
 * the plan is uncapped.
 */
export function LimitMeter({
  limitKey,
  used,
  noun,
  role,
  className = "",
}: {
  limitKey: string;
  used: number;
  noun: string;
  role?: string;
  className?: string;
}) {
  const { loading, limitFor, remainingFor } = useEntitlementChecks();

  if (loading) return null;

  const cap = limitFor(limitKey);
  if (cap === null) return null;

  const remaining = remainingFor(limitKey, used) ?? 0;
  const exhausted = remaining === 0;

  return (
    <div className={`flex items-center gap-2 text-xs ${className}`}>
      <span className={exhausted ? "font-semibold text-red-600" : "text-gray-500"}>
        {used} of {cap} {noun} used
      </span>
      {exhausted && <UpgradeLink role={role}>Upgrade for more</UpgradeLink>}
    </div>
  );
}
