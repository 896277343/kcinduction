import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/legacy-redirects";

const wordpressHostname = process.env.WORDPRESS_HOSTNAME;
const wordpressUrl = process.env.WORDPRESS_URL;
const parsedWordpressHostname = wordpressUrl ? new URL(wordpressUrl).hostname : undefined;
const imageHostnames = Array.from(
  new Set(
    [wordpressHostname, parsedWordpressHostname]
      .filter((hostname): hostname is string => Boolean(hostname))
      .reduce<string[]>((hostnames, hostname) => {
        const normalizedHostname = hostname.replace(/^https?:\/\//, "");
        if (normalizedHostname.startsWith("www.")) {
          hostnames.push(normalizedHostname, normalizedHostname.replace(/^www\./, ""));
        } else {
          hostnames.push(normalizedHostname, `www.${normalizedHostname}`);
        }
        return hostnames;
      }, [])
  )
);

const nextConfig: NextConfig = {
  distDir: process.env.KC_BUILD_DIR || ".next-local",
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // Only ordinary, anonymous homepage documents are candidates for the
        // short Cloudflare edge-cache experiment. RSC and cookie-bearing
        // responses must keep their normal Next.js cache behavior.
        source: "/",
        missing: [
          { type: "header", key: "rsc" },
          { type: "header", key: "cookie" },
        ],
        headers: [
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=120" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: imageHostnames.map((hostname) => ({
      protocol: "https",
      hostname,
      port: "",
      pathname: "/**",
    })),
  },
  async redirects() {
    return [
      ...[
        "sf6-leak-detector", "sf6-room-monitor", "sf6-gas-analyzer",
        "sf6-gas-filling-cart", "sf6-gas-filling-kit", "sf6-gas-fittings",
        "sf6-service-carts", "sf6-regeneration-system", "mobile-sf6-vacuum-pump-unit",
      ].map((slug) => ({ source: `/en/products/${slug}`, destination: "/products", statusCode: 301 })),
      { source: "/en", destination: "/", statusCode: 301, missing: [{ type: "query" as const, key: "_kc_internal_locale" }] },
      { source: "/en/:path+", destination: "/:path+", statusCode: 301, missing: [{ type: "query" as const, key: "_kc_internal_locale" }] },
      {
        source: "/:path*",
        has: [{ type: "host", value: "kc-induction.com" }],
        destination: "https://www.kc-induction.com/:path*",
        statusCode: 301,
      },
      ...legacyRedirects,
      { source: "/products/sf6-leak-detector", destination: "/products", permanent: true },
      { source: "/products/sf6-room-monitor", destination: "/products", permanent: true },
      { source: "/products/sf6-gas-analyzer", destination: "/products", permanent: true },
      { source: "/products/sf6-gas-filling-cart", destination: "/products", permanent: true },
      { source: "/products/sf6-gas-filling-kit", destination: "/products", permanent: true },
      { source: "/products/sf6-gas-fittings", destination: "/products", permanent: true },
      { source: "/products/sf6-service-carts", destination: "/products", permanent: true },
      { source: "/products/sf6-regeneration-system", destination: "/products", permanent: true },
      { source: "/products/mobile-sf6-vacuum-pump-unit", destination: "/products", permanent: true },
      { source: "/sf6-calculator", destination: "/products", permanent: true },
      { source: "/projects", destination: "/solutions", permanent: true },
      { source: "/projects/sf6-gas-handling-and-regeneration-base", destination: "/solutions", permanent: true },
      { source: "/projects/sf6-gas-handling-for-underground-substation", destination: "/solutions", permanent: true },
      { source: "/projects/sf6-use-for-gas-insulated-switchgear-manufacturers", destination: "/solutions", permanent: true },
      { source: "/projects/ultra-high-voltage-sf6-handling-equipment", destination: "/solutions", permanent: true },
    ];
  },
};

export default nextConfig;
