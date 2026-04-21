"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
      <Skeleton className="h-10 w-3/4 rounded-lg" />
      <Skeleton className="h-6 w-1/2 rounded-lg" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}