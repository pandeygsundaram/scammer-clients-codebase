"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { CollaborationModal } from "@/features/collaboration/CollaborationModal";

export default function Collaboration() {
  const movieId = useSelectedMovieId();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-gray-100 bg-white py-16 text-center shadow-sm">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <Users className="h-7 w-7" />
      </span>
      <div>
        <h3 className="text-lg font-bold text-gray-900">Collaboration</h3>
        <p className="mt-1 text-sm text-gray-500">
          Invite cast &amp; crew and manage who has access to this project.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
      >
        Manage collaboration
      </button>

      <CollaborationModal
        open={open}
        onClose={() => setOpen(false)}
        movieId={movieId || null}
      />
    </div>
  );
}
