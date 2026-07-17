"use client";

import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

/**
 * Shown when a collaborator opens a project module they were not granted
 * access to (direct URL navigation). Server-side APIs enforce the real
 * boundary; this is the user-facing "you don't have access" screen.
 */
export function RestrictedAccess({ moduleLabel }: { moduleLabel?: string }) {
  const router = useRouter();

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
          <Lock className="h-8 w-8" />
        </span>
        <h2 className="text-xl font-bold text-gray-900">Restricted access</h2>
        <p className="text-sm leading-relaxed text-gray-500">
          You don&apos;t have access to
          {moduleLabel ? ` the ${moduleLabel} module` : " this module"} on this
          project. Ask the project owner to grant you access.
        </p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-1 rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
        >
          Back to overview
        </button>
      </div>
    </div>
  );
}
