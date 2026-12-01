"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { apiRequest } from "@/lib/api";

export function PortfolioViewTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/cms")) {
      return;
    }

    // Prevent duplicate tracking for the same route.
    if (lastTrackedPath.current === pathname) {
      return;
    }

    lastTrackedPath.current = pathname;

    apiRequest<{ message: string }>("/api/views", {
      method: "POST",
    }).catch((error) => {
      console.error("Failed to record portfolio view:", error);
    });
  }, [pathname]);

  return null;
}
