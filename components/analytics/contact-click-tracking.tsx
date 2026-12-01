"use client";

import { useEffect } from "react";
import { contactMethodForHref } from "@/lib/analytics/google-ads";

type GtagWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

export function ContactClickTracking() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const method = contactMethodForHref(link.href);
      if (!method) return;

      const trackingWindow = window as GtagWindow;
      const parameters = { contact_method: method, page_path: window.location.pathname };
      trackingWindow.gtag?.("event", "contact_click", parameters);
      trackingWindow.dataLayer?.push({ event: "kc_contact_click", ...parameters });
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return null;
}
