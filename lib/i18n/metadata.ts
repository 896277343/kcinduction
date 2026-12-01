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

  return {
    ...source,
    title: text(source.title) as Metadata["title"],
    description: text(source.description) as Metadata["description"],
    alternates: {
      ...source.alternates,
      canonical,
      languages: {
        ...Object.fromEntries(getPublishedLocales().map((language) => [language, urlFor(language)])),
        "x-default": urlFor("en"),
      },
    },
    ...(source.openGraph && {
      openGraph: {
        ...source.openGraph,
        title: text(source.openGraph.title),
        description: text(source.openGraph.description),
        url: canonical,
      } as Metadata["openGraph"],
    }),
    ...(source.twitter && {
      twitter: {
        ...source.twitter,
        title: text(source.twitter.title),
        description: text(source.twitter.description),
      } as Metadata["twitter"],
    }),
  };
}
