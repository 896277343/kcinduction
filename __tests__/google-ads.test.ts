import { describe, expect, it } from "vitest";
import { contactMethodForHref } from "@/lib/analytics/google-ads";

describe("contact click classification", () => {
  it("tracks the sales mailbox, phone links, and WhatsApp links", () => {
    expect(contactMethodForHref("mailto:sales@kc-induction.com?subject=Inquiry")).toBe("email");
    expect(contactMethodForHref("tel:+8613937109134")).toBe("phone");
    expect(contactMethodForHref("https://wa.me/8613937109134")).toBe("whatsapp");
    expect(contactMethodForHref("https://api.whatsapp.com/send?phone=8613937109134")).toBe("whatsapp");
  });

  it("ignores unrelated destinations", () => {
    expect(contactMethodForHref("mailto:someone@example.com")).toBeNull();
    expect(contactMethodForHref("https://www.example.com/contact")).toBeNull();
    expect(contactMethodForHref("https://wa.me.evil.example/123")).toBeNull();
  });
});
