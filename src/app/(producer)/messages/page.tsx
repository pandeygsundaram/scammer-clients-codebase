"use client";

import { MessagesView } from "@/components/messages/MessagesView";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

export default function MessagesPage() {
  return (
    <div className="w-full p-1 md:p-6">
      <DefaultTopbarRegistrar />
      <MessagesView movieIdFromUrl={null} />
    </div>
  );
}
