import { localizePageMetadata } from "@/lib/i18n/metadata";
import { isLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SolutionLanding } from "@/components/landing/solution-landing";
import { solutionPages } from "@/lib/solution-pages";
import { siteConfig } from "@/site.config";

const page = solutionPages["induction-hardening-machine"];
const pageMetadata: Metadata = { title: page.primaryKeyword, description: page.metaDescription, keywords: [page.primaryKeyword, "induction quenching machine", "CNC induction hardening machine", "induction heat treatment equipment"], alternates: { canonical: `${siteConfig.site_domain}/${page.slug}` } };
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return localizePageMetadata(pageMetadata, locale, "/induction-hardening-machine");
}

export default function Page() { return <SolutionLanding page={page} />; }
