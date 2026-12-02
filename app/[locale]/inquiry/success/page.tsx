import { localizePageMetadata } from "@/lib/i18n/metadata";
import { isLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";

import { T, TV } from "@/components/i18n/text";
import { InquiryConversion } from "@/components/analytics/inquiry-conversion";
import { INQUIRY_CONVERSION_COOKIE } from "@/lib/analytics/google-ads";
import Link from "@/components/i18n/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";

type SuccessPageProps = {
  searchParams?: Promise<{
    product?: string | string[];
    product_slug?: string | string[];
    status?: string | string[];
    reason?: string | string[];
  }>;
};

const pageMetadata: Metadata = {
  title: `Inquiry Status | ${siteConfig.site_name}`,
  description:
    "View the status of your induction heating solution inquiry.",
  alternates: {
    canonical: `${siteConfig.site_domain}/inquiry/success`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return localizePageMetadata(pageMetadata, locale, "/inquiry/success");
}

export default async function InquirySuccessPage({
  searchParams,
}: SuccessPageProps) {
  const resolvedSearchParams = await searchParams;
  const product = Array.isArray(resolvedSearchParams?.product)
    ? resolvedSearchParams?.product[0]
    : resolvedSearchParams?.product;
  const status = Array.isArray(resolvedSearchParams?.status)
    ? resolvedSearchParams?.status[0]
    : resolvedSearchParams?.status;
  const reason = Array.isArray(resolvedSearchParams?.reason)
    ? resolvedSearchParams?.reason[0]
    : resolvedSearchParams?.reason;
  const isSuccess = status === "success";
  const conversionId = isSuccess ? (await cookies()).get(INQUIRY_CONVERSION_COOKIE)?.value ?? null : null;
  const failureMessage = reason === "content_length"
    ? <T id="315bfff0e4c9c38e" />
    : reason === "invalid_input"
      ? <T id="a31a424f96ae24ef" />
    : reason === "content_link"
      ? <T id="8676bbad7a776917" />
      : reason === "name_length"
        ? <T id="fd5cb6206686184c" />
        : null;

  return (
    <div className="min-h-screen bg-[#07111b] py-24 text-white">
      <InquiryConversion transactionId={conversionId} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-white/10 bg-[#0b1825] p-8 shadow-2xl sm:p-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-orange-300">
            <T id="0d4768c5ab5f3ae5" /> {isSuccess ? <T id="49f19beeecf442ef" /> : <T id="63cdbf0ebd1d2d8e" />}
          </p>
          <h1 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
            {isSuccess ? <T id="3b352b0757685f1d" /> : <T id="4f0e2e95661b85b2" />}
          </h1>
          <p className="mb-8 text-base leading-7 text-slate-300 sm:text-lg">
            {isSuccess ? <T id="78baa3ead3e1fc21" /> : failureMessage ?? <T id="498725a92778d5d8" />}
            {product && <> ({product.slice(0, 200)})</>}
          </p>

          <div className="grid gap-4 rounded-xl border border-white/10 bg-white/[.04] p-5 text-sm text-slate-300 sm:grid-cols-2">
            <div>
              <p className="mb-1 font-semibold text-white"><T id="969ccbd3cf6300ec" /></p>
              <p>{<TV>{siteConfig.contact.email}</TV>}</p>
            </div>
            <div>
              <p className="mb-1 font-semibold text-white"><T id="63dceb8800b2dd4a" /></p>
              <p>{<TV>{siteConfig.contact.phone}</TV>}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="bg-orange-500 text-slate-950 hover:bg-orange-400">
              <Link href="/products"><T id="7d124fe2831941af" /></Link>
            </Button>
            <Button asChild variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/products"><T id="aad4931ec724e331" /></Link>
            </Button>
            <Button asChild variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/contact"><T id="1ac282f02ec0c8af" /></Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
