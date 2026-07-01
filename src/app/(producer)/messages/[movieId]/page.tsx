"use client";

import { use } from "react";
import { MessagesView } from "@/components/messages/MessagesView";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

export default function MessagesByMoviePage({
  params,
}: {
  params: Promise<{ movieId: string }>;
}) {
  const { movieId } = use(params);

  return (
    <div className="w-full p-1 md:p-6">
      <DefaultTopbarRegistrar />
      <MessagesView movieIdFromUrl={movieId || null} />
    </div>
  );
}
