import { localizePageMetadata } from "@/lib/i18n/metadata";
import { isLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import Link from "@/components/i18n/link";
import { T, TV } from "@/components/i18n/text";
import { siteConfig } from "@/site.config";
import type { Metadata } from "next";

const pageMetadata: Metadata = {
  title: "About KC Induction | Induction Heating Engineering",
  description: "Learn about KC Induction's digital power supplies, application engineering, manufacturing and induction heating solutions.",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return localizePageMetadata(pageMetadata, locale, "/about");
}

export default function AboutPage() {
  return <main className="bg-[#07111b] text-white">
    <section className="border-b border-white/10 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <p className="text-sm font-semibold uppercase tracking-[.18em] text-orange-300"><T id="1a9014f6ea6a29a8" /></p>
        <h1 className="mt-6 max-w-4xl text-5xl font-semibold tracking-tight sm:text-7xl"><T id="c8e043ce7bd3e99a" /></h1>
        <p className="mt-8 max-w-3xl text-lg leading-8 text-slate-300"><T id="60c826538ec4775b" /></p>
      </div>
    </section>
    <section className="bg-[#f3f1ea] py-24 text-slate-950">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
        <div><h2 className="text-3xl font-semibold"><T id="ff9a69900d29c382" /></h2><p className="mt-5 leading-8 text-slate-700"><T id="fd13527ce31295b8" /></p></div>
        <div><h2 className="text-3xl font-semibold"><T id="e0c1673baa59805b" /></h2><p className="mt-5 leading-8 text-slate-700"><T id="570e089f9031417f" /></p></div>
      </div>
    </section>
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <h2 className="text-3xl font-semibold"><T id="c4886e132c451509" /></h2>
        <p className="mt-5 max-w-2xl leading-8 text-slate-300"><T id="d0568ab7fdc9af27" /></p>
        <Link href="/contact" className="mt-8 inline-flex min-h-14 items-center rounded-md bg-orange-500 px-7 font-semibold text-slate-950 hover:bg-orange-400"><T id="3493d267c376457b" /></Link>
        <p className="mt-8 text-sm text-slate-400">{<TV>{siteConfig.brand.legalName}</TV>} · {<TV>{siteConfig.contact.address}</TV>}</p>
      </div>
    </section>
  </main>;
}
