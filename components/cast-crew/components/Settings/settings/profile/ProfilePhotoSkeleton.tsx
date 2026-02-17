"use client";

import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

export default function ProfilePhotoSkeleton() {
  return (
    <div className="p-6 flex flex-col items-center">
      {/* Avatar */}
      <Skeleton className="w-28 h-28 rounded-full mb-4" />

      {/* Name */}
      <Skeleton className="h-4 w-32 mb-2" />

      {/* Role */}
      <Skeleton className="h-3 w-20 mb-4" />

      {/* Badge */}
      <Skeleton className="h-6 w-16 rounded-md mb-6" />

      {/* Button */}
      <Skeleton className="h-10 w-full rounded-xl" />
    </div>
  );
}
