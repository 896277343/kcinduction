import { localizePageMetadata } from "@/lib/i18n/metadata";
import { isLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PowerSupplyLanding } from "@/components/landing/power-supply-landing";
import { powerSupplyPages } from "@/lib/power-supply-pages";
import { siteConfig } from "@/site.config";

const page = powerSupplyPages["ultra-high-frequency-induction-power-supply"];
const pageMetadata: Metadata = { title: "Ultra High Frequency Induction Power Supply | 200–1000 kHz", description: "Solid-state 200–1000 kHz induction power supplies for precision hardening, fine wire, small parts and micro brazing. Standard models to 300–400 kHz.", keywords: ["ultra high frequency induction power supply", "solid state induction power supply", "high frequency induction generator", "micro brazing power supply", "precision induction heating"], alternates: { canonical: `${siteConfig.site_domain}/${page.slug}` } };
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return localizePageMetadata(pageMetadata, locale, "/ultra-high-frequency-induction-power-supply");
}

export default function Page() { return <PowerSupplyLanding page={page} />; }
