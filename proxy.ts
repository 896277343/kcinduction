import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n/config";

const removedContentRoutes = ["/posts", "/pages"];
const retiredProductSlugs = new Set([
  "sf6-leak-detector", "sf6-room-monitor", "sf6-gas-analyzer",
  "sf6-gas-filling-cart", "sf6-gas-filling-kit", "sf6-gas-fittings",
  "sf6-service-carts", "sf6-regeneration-system", "mobile-sf6-vacuum-pump-unit",
]);

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const firstSegment = pathname.split("/")[1];
  if (firstSegment === defaultLocale) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
    return NextResponse.redirect(url, 301);
  }
  const publicPath = isLocale(firstSegment)
    ? `/${pathname.split("/").slice(2).join("/")}`
    : pathname;
  const localePrefix = isLocale(firstSegment) ? `/${firstSegment}` : "";

  if (retiredProductSlugs.has(publicPath.split("/")[2]) && /^\/products\/[^/]+\/?$/.test(publicPath)) {
    return NextResponse.redirect(new URL(`${localePrefix}/products`, request.url), 301);
  }
  if (publicPath === "/sf6-calculator" || publicPath === "/sf6-calculator/") {
    return NextResponse.redirect(new URL(`${localePrefix}/products`, request.url), 301);
  }
  if (publicPath === "/projects" || publicPath.startsWith("/projects/")) {
    return NextResponse.redirect(new URL(`${localePrefix}/solutions`, request.url), 301);
  }

  if (removedContentRoutes.some((route) => publicPath === route || publicPath.startsWith(`${route}/`))) {
    return new NextResponse("This legacy content is no longer available.", {
      status: 410,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  if (!isLocale(firstSegment)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") url.protocol = "http:";
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|admin|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
