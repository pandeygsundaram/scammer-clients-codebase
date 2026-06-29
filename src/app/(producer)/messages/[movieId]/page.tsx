"use client";

import { use } from "react";
import { MessagesView } from "@/components/messages/MessagesView";

export default function MessagesByMoviePage({
  params,
}: {
  params: Promise<{ movieId: string }>;
}) {
  const { movieId } = use(params);

  return (
    <div className="w-full p-1 md:p-6">
      <MessagesView movieIdFromUrl={movieId || null} />
    </div>
  );
}
