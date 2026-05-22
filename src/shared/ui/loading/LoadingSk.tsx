import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

export const LoadingSk = () => {
  return (
    <div className="flex w-full justify-center max-w-full flex-wrap gap-[.4%]">
      {Array.from({ length: 15 }).map((_, index) => (
        <div className="w-[24%] m-1" key={index}>
          <div className="">
            <Skeleton className="h-[22vh] p-5 mb-4" />
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
