"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackPageView } from "@/lib/analytics/gtag";
import { captureUtmFromUrl } from "@/lib/analytics/utm";
import { MetaPixel } from "./MetaPixel";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastUrlRef = useRef<string>("");

  useEffect(() => {
    const search = searchParams?.toString() ? `?${searchParams.toString()}` : "";
    const fullPath = `${pathname}${search}`;
    if (lastUrlRef.current === fullPath) return;
    lastUrlRef.current = fullPath;

    captureUtmFromUrl(search, pathname);
    trackPageView(window.location.href);
  }, [pathname, searchParams]);

  return <MetaPixel />;
}
