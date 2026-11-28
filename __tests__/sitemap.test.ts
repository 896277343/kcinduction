import { afterEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";

afterEach(() => vi.unstubAllEnvs());

describe("multilingual sitemap", () => {
  it("links each published locale and the default language", () => {
    vi.stubEnv("PUBLISHED_LOCALES", "en,ar,ko");
    const entries = sitemap();
    const koreanWhyUs = entries.find((entry) => entry.url.endsWith("/ko/why-us"));

    expect(koreanWhyUs?.alternates?.languages).toEqual({
      en: "https://www.kc-induction.com/why-us",
      ar: "https://www.kc-induction.com/ar/why-us",
      ko: "https://www.kc-induction.com/ko/why-us",
      "x-default": "https://www.kc-induction.com/why-us",
    });
  });
});
