import "server-only";

import { defaultLocale, type Locale } from "@/lib/i18n/config";

const apiBase = (process.env.TRANSPOSH_API_URL || process.env.WORDPRESS_URL || "").replace(/\/$/, "");
const apiSecret = process.env.TRANSPOSH_HEADLESS_SECRET || "";

type TranslationResponse = { results?: string[]; translated_mask?: boolean[] };

export async function translateStrings(strings: string[], locale: Locale): Promise<string[]> {
  if (locale === defaultLocale || strings.length === 0) return strings;
  if (!apiBase || apiSecret.length < 24) {
    console.warn("Transposh Headless API is not configured; returning source content");
    return strings;
  }
  // Translate around the brand name so machine translation cannot rename it.
  const brand = "KC Induction";
  const parts = strings.map((value) => value.split(brand));
  const nonEmpty = parts.flatMap((segments, stringIndex) => segments.map((value, partIndex) => ({ value, stringIndex, partIndex }))).filter(({ value }) => value.trim());
  if (!nonEmpty.length) return strings;
  try {
    const response = await fetch(`${apiBase}/wp-json/transposh/v1/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Transposh-Key": apiSecret },
      body: JSON.stringify({ source_language: defaultLocale, language: locale, format: "text", strings: nonEmpty.map(({ value }) => value) }),
      cache: "force-cache",
      next: { revalidate: 86400, tags: [`transposh-${locale}`] },
      signal: AbortSignal.timeout(65000),
    });
    if (!response.ok) return strings;
    const payload = (await response.json()) as TranslationResponse;
    if (!Array.isArray(payload.results) || payload.results.length !== nonEmpty.length) return strings;
    nonEmpty.forEach(({ stringIndex, partIndex, value }, resultIndex) => {
      parts[stringIndex][partIndex] = payload.results![resultIndex] || value;
    });
    return parts.map((segments) => segments.join(brand));
  } catch (error) {
    console.warn(`Transposh translation request failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    return strings;
  }
}

export async function translateCatalog(catalog: Record<string, string>, locale: Locale) {
  if (locale === defaultLocale) return catalog;
  const entries = Object.entries(catalog);
  const translated: Record<string, string> = {};
  const batches = Array.from({ length: Math.ceil(entries.length / 50) }, (_, index) => entries.slice(index * 50, (index + 1) * 50));
  // Keep at most four requests in flight to avoid a long serial cold-cache wait
  // without overwhelming the WordPress translation API.
  for (let offset = 0; offset < batches.length; offset += 4) {
    const results = await Promise.all(batches.slice(offset, offset + 4).map((batch) =>
      translateStrings(batch.map(([, value]) => value), locale),
    ));
    results.forEach((values, batchIndex) => {
      batches[offset + batchIndex].forEach(([key, source], index) => { translated[key] = values[index] || source; });
    });
  }
  const heroHeadlines: Partial<Record<Locale, [string, string]>> = {
    ko: ["필요한 곳에 정확하게 열을 전달합니다.", "공정에 맞춘 유도 가열."],
    de: ["Wärme genau dort, wo sie gebraucht wird.", "Abgestimmt auf Ihren Prozess."],
    ar: ["الحرارة بدقة حيث تحتاج إليها.", "حلول تسخين حثي تناسب عمليتك."],
    ru: ["Тепло именно там, где оно необходимо.", "Под вашу технологическую задачу."],
    es: ["Calor preciso donde se necesita.", "Adaptado a su proceso."],
  };
  const headline = heroHeadlines[locale];
  if (headline) {
    translated["90e8c9272a1b17ea"] = headline[0];
    translated["f206a5b0230f3f6b"] = headline[1];
  }
  return translated;
}
