"use client";

import { MessagesView } from "@/components/messages/MessagesView";



export default function MessagesPage() {
  return (
    <div className="w-full p-6">
      <MessagesView module="agency" />
    </div>
  );
}