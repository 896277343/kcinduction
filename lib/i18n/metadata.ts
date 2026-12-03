import "server-only";

import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import { translateStrings } from "@/lib/transposh";
import { getPublishedLocales, localizePath, type Locale } from "./config";

export async function localizePageMetadata(source: Metadata, locale: Locale, path: string): Promise<Metadata> {
  const urlFor = (language: Locale) => new URL(localizePath(path, language), siteConfig.site_domain).toString();
  const canonical = urlFor(locale);
  const strings = [
    source.title,
    source.description,
    source.openGraph && "title" in source.openGraph ? source.openGraph.title : undefined,
    source.openGraph && "description" in source.openGraph ? source.openGraph.description : undefined,
    source.twitter && "title" in source.twitter ? source.twitter.title : undefined,
    source.twitter && "description" in source.twitter ? source.twitter.description : undefined,
  ].filter((value): value is string => typeof value === "string");
  const uniqueStrings = [...new Set(strings)];
  const translations = await translateStrings(uniqueStrings, locale);
  const translated = new Map(uniqueStrings.map((value, index) => [value, translations[index]]));
  const text = (value: unknown) => typeof value === "string" ? translated.get(value) ?? value : value;
  const translatedTitle = text(source.title);
  const brandSuffix = " | KC Induction";
  const pageTitle = typeof translatedTitle === "string" &&
    !translatedTitle.includes("KC Induction") &&
    translatedTitle.length + brandSuffix.length <= 62
    ? `${translatedTitle}${brandSuffix}`
    : translatedTitle;
  const socialTitle = typeof pageTitle === "string" ? pageTitle : undefined;
  const socialDescription = text(source.description);

  return {
    ...source,
    metadataBase: new URL(siteConfig.site_domain),
    title: pageTitle as Metadata["title"],
    description: text(source.description) as Metadata["description"],
    alternates: {
      ...source.alternates,
      canonical,
      languages: {
        ...Object.fromEntries(getPublishedLocales().map((language) => [language, urlFor(language)])),
        "x-default": urlFor("en"),
      },
    },
    openGraph: {
      ...source.openGraph,
      ...(!source.openGraph && { type: "website" }),
      title: text(source.openGraph?.title) ?? socialTitle,
      description: text(source.openGraph?.description) ?? socialDescription,
      siteName: siteConfig.site_name,
      images: source.openGraph?.images ?? [{ url: "/opengraph-image.jpeg", width: 1200, height: 630, alt: siteConfig.site_name }],
      url: canonical,
    } as Metadata["openGraph"],
    twitter: {
      ...source.twitter,
      ...(!source.twitter && { card: "summary_large_image" }),
      title: text(source.twitter?.title) ?? socialTitle,
      description: text(source.twitter?.description) ?? socialDescription,
      images: source.twitter?.images ?? ["/twitter-image.jpeg"],
    } as Metadata["twitter"],
  };
}
