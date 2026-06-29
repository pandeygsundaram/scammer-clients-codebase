"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MessagesView } from "@/components/messages/MessagesView";

function MessagesPageContent() {
  const searchParams = useSearchParams();
  const movieId = searchParams.get("movie") || null;

  return (
    <div className="w-full p-1 md:p-6">
      <MessagesView movieIdFromUrl={movieId} />
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={null}>
      <MessagesPageContent />
    </Suspense>
  );
}
