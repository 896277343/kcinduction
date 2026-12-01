import { localizePageMetadata } from "@/lib/i18n/metadata";
import { isLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SolutionLanding } from "@/components/landing/solution-landing";
import { solutionPages } from "@/lib/solution-pages";
import { siteConfig } from "@/site.config";

const page = solutionPages["induction-brazing-system"];
const pageMetadata: Metadata = { title: "Induction Brazing Machine & Automated Systems", description: page.metaDescription, keywords: [page.primaryKeyword, "induction brazing equipment", "automatic induction brazing machine", "copper tube brazing machine"], alternates: { canonical: `${siteConfig.site_domain}/${page.slug}` } };
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return localizePageMetadata(pageMetadata, locale, "/induction-brazing-system");
}

export default function Page() { return <SolutionLanding page={page} />; }
