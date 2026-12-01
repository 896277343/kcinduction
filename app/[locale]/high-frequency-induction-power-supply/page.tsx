import { localizePageMetadata } from "@/lib/i18n/metadata";
import { isLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PowerSupplyLanding } from "@/components/landing/power-supply-landing";
import { powerSupplyPages } from "@/lib/power-supply-pages";
import { siteConfig } from "@/site.config";

const page = powerSupplyPages["high-frequency-induction-power-supply"];
const pageMetadata: Metadata = { title: "High Frequency Induction Heating Power Supply | 50–200 kHz", description: "30–200 kW high frequency induction heating power supplies for surface hardening, induction brazing and localized heating. Compare IGBT power supply models.", keywords: ["high frequency induction power supply", "high frequency induction heating power supply", "IGBT induction heating power supply", "induction brazing power supply", "induction hardening power supply"], alternates: { canonical: `${siteConfig.site_domain}/${page.slug}` } };
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return localizePageMetadata(pageMetadata, locale, "/high-frequency-induction-power-supply");
}

export default function Page() { return <PowerSupplyLanding page={page} />; }
