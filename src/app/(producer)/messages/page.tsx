"use client";

import { useSearchParams } from "next/navigation";
import { MessagesView } from "@/components/messages/MessagesView";

export default function MessagesPage() {
  const searchParams = useSearchParams();
  const movieId = searchParams.get("movie") || null;

  return (
    <div className="w-full p-1 md:p-6">
      <MessagesView movieIdFromUrl={movieId} />
    </div>
  );
}
