"use client";

import { useEffect } from "react";
import { INQUIRY_CONVERSION_ID } from "@/lib/analytics/google-ads";

export function InquiryConversion({ transactionId }: { transactionId: string | null }) {
  useEffect(() => {
    if (!transactionId || typeof window.gtag !== "function") return;
    const storageKey = "kc_last_inquiry_conversion";
    try {
      if (sessionStorage.getItem(storageKey) === transactionId) return;
    } catch {
      // Private browsing can make sessionStorage unavailable.
    }
    window.gtag("event", "conversion", {
      send_to: INQUIRY_CONVERSION_ID,
      transaction_id: transactionId,
    });
    try { sessionStorage.setItem(storageKey, transactionId); } catch { /* no storage */ }
  }, [transactionId]);

  return null;
}
