import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/transposh", () => ({
  translateStrings: async (strings: string[], locale: string) => strings.map((value) => locale === "en" ? value : `${locale}:${value}`),
}));

import { localizePageMetadata } from "@/lib/i18n/metadata";

afterEach(() => vi.unstubAllEnvs());

describe("localized page metadata", () => {
  it("keeps the canonical on the current locale and publishes reciprocal alternates", async () => {
    vi.stubEnv("PUBLISHED_LOCALES", "en,ar,ko");
    const metadata = await localizePageMetadata({
      title: "Products",
      description: "Power supplies",
      openGraph: { title: "Products", description: "Power supplies", url: "https://www.kc-induction.com/products" },
    }, "ar", "/products");

    expect(metadata.title).toBe("ar:Products | KC Induction");
    expect(metadata.description).toBe("ar:Power supplies");
    expect(metadata.alternates?.canonical).toBe("https://www.kc-induction.com/ar/products");
    expect(metadata.alternates?.languages).toEqual({
      en: "https://www.kc-induction.com/products",
      ar: "https://www.kc-induction.com/ar/products",
      ko: "https://www.kc-induction.com/ko/products",
      "x-default": "https://www.kc-induction.com/products",
    });
    expect(metadata.openGraph?.url).toBe("https://www.kc-induction.com/ar/products");
  });
});
