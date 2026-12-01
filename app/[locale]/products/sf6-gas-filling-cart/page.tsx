import { localizePageMetadata } from "@/lib/i18n/metadata";
import { isLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createProductMetadata } from "../product-metadata";
import ProductContent from "./product-content";

const pageMetadata: Metadata = createProductMetadata({
  slug: "sf6-gas-filling-cart",
  name: "SF6 Gas Filling Cart",
  model: "SF6-FC-6000",
  description:
    "Mobile SF6 gas filling cart with integrated vacuum pump, gas recovery system, and precise filling capabilities for power industry maintenance.",
  shortDescription:
    "Mobile SF6 gas filling cart with precise filling, vacuum pump, and recovery system.",
  titleSuffix: "SF6 Gas Filling Equipment",
  openGraphTitle: "SF6 Gas Filling Cart - Precision Gas Filling System",
  twitterTitle: "SF6 Gas Filling Cart | SF6 Equipment",
  imagePath: "/pics/products/SF6-Gas-Filling-Cart-p.webp",
  keywords: [
    "SF6 gas filling cart",
    "SF6 filling equipment",
    "gas recovery cart",
    "SF6 pressure control system",
    "SF6 maintenance cart",
    "portable SF6 filling machine",
  ],
});

const ProductPage = () => {
  return <ProductContent />;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return localizePageMetadata(pageMetadata, locale, "/products/sf6-gas-filling-cart");
}

export default ProductPage;
