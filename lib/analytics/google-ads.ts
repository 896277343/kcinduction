export const GOOGLE_ADS_ID = "AW-646077271";
export const INQUIRY_CONVERSION_ID = "AW-646077271/IGCQCLPtpsYbENe2ibQC";
export const INQUIRY_CONVERSION_COOKIE = "kc_inquiry_conversion";

export type ContactMethod = "email" | "phone" | "whatsapp";

export function contactMethodForHref(href: string): ContactMethod | null {
  if (/^mailto:sales@kc-induction\.com(?:[?]|$)/i.test(href)) return "email";
  if (/^tel:/i.test(href)) return "phone";
  try {
    const url = new URL(href);
    if (url.protocol === "https:" && /^(?:wa\.me|(?:api\.|web\.|www\.)?whatsapp\.com)$/i.test(url.hostname)) {
      return "whatsapp";
    }
  } catch {
    // Relative and non-URL links are not WhatsApp links.
  }
  return null;
}
