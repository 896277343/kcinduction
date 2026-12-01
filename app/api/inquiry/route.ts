import { NextRequest, NextResponse } from "next/server";
import { isIP } from "node:net";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { INQUIRY_CONVERSION_COOKIE } from "@/lib/analytics/google-ads";
import { siteConfig } from "@/site.config";

const INQUIRY_ENDPOINT = process.env.INQUIRY_ENDPOINT_URL || "https://inquiry.sf6sf6.com/updata_ppc.php";
const inquirySchema = z.object({
  email: z.string().trim().email().max(254),
  content: z.string().trim().min(5).max(2000),
  name: z.string().trim().max(30).refine((value) => !value || value.length >= 2).optional(),
  product_name: z.string().trim().max(200).optional(),
  product_slug: z.string().trim().max(160).optional(),
  product_model: z.string().trim().max(160).optional(),
  company: z.string().trim().max(200).optional(),
  country: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(80).optional(),
  from_company: z.string().trim().max(200).optional(),
  referer: z.string().trim().max(500).optional(),
  landing_page: z.string().trim().max(200).optional(),
  consent: z.enum(["yes"]).optional(),
});

function firstValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function sanitizePath(path: string, fallback: string) {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return fallback;
  }

  return path;
}

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ message: "Invalid form data" }, { status: 400 });
  }

  const successPath = sanitizePath(
    firstValue(formData.get("success_path")),
    "/inquiry/success"
  );
  const failurePath = sanitizePath(
    firstValue(formData.get("failure_path")),
    successPath
  );
  const fields = Object.fromEntries(
    Object.keys(inquirySchema.shape).map((key) => [key, firstValue(formData.get(key)) || undefined]),
  );
  const parsed = inquirySchema.safeParse(fields);
  if (!parsed.success) {
    const redirectUrl = new URL(failurePath, siteConfig.site_domain);
    redirectUrl.searchParams.set("status", "error");
    redirectUrl.searchParams.set("reason", "invalid_input");
    return NextResponse.redirect(redirectUrl, { status: 303 });
  }
  const productName = parsed.data.product_name ?? "";
  const productSlug = parsed.data.product_slug ?? "";
  const payload = new URLSearchParams();
  for (const [key, value] of Object.entries(parsed.data)) {
    if (value !== undefined) payload.set(key, value);
  }

  // The receiving system historically expects a name. Keep the field optional
  // for visitors while giving that legacy field a clear placeholder.
  if (!payload.get("name")?.trim()) payload.set("name", "Not provided");

  // The inquiry system uses these values for its spam classification. Without
  // forwarding them, every visitor looks like the same Node.js proxy process.
  const headers: Record<string, string> = {
    "Content-Type": "application/x-www-form-urlencoded",
    "X-Requested-With": "XMLHttpRequest",
  };
  const userAgent = request.headers.get("user-agent");
  const language = request.headers.get("accept-language");
  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (userAgent) headers["User-Agent"] = userAgent.slice(0, 512);
  if (language) headers["Accept-Language"] = language.slice(0, 256);
  if (forwardedIp && isIP(forwardedIp) && forwardedIp !== "::1" && forwardedIp !== "127.0.0.1") {
    headers["X-Forwarded-For"] = forwardedIp;
  }

  let failureReason = "";
  try {
    const response = await fetch(INQUIRY_ENDPOINT, {
      method: "POST",
      headers,
      body: payload.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    const responseBody = (await response.text()).trim();
    const resultCode = response.headers.get("x-ray-code");
    if (!response.ok || resultCode !== "Success") {
      if (/content field length/i.test(responseBody)) failureReason = "content_length";
      else if (/content can not contain links/i.test(responseBody)) failureReason = "content_link";
      else if (/username field length/i.test(responseBody)) failureReason = "name_length";
      throw new Error(`Inquiry endpoint rejected request (HTTP ${response.status}, result ${resultCode ?? "missing"}): ${responseBody.slice(0, 120)}`);
    }

    const redirectUrl = new URL(successPath, siteConfig.site_domain);
    redirectUrl.searchParams.set("status", "success");
    if (productName) redirectUrl.searchParams.set("product", productName);
    if (productSlug) redirectUrl.searchParams.set("product_slug", productSlug);
    const redirect = NextResponse.redirect(redirectUrl, { status: 303 });
    redirect.cookies.set(INQUIRY_CONVERSION_COOKIE, randomUUID(), {
      httpOnly: true,
      secure: redirectUrl.protocol === "https:",
      sameSite: "lax",
      maxAge: 300,
      path: "/",
    });
    return redirect;
  } catch (error) {
    console.error("Inquiry submission failed:", error);
    const redirectUrl = new URL(failurePath, siteConfig.site_domain);
    redirectUrl.searchParams.set("status", "error");
    if (failureReason) redirectUrl.searchParams.set("reason", failureReason);
    if (productName) redirectUrl.searchParams.set("product", productName);
    if (productSlug) redirectUrl.searchParams.set("product_slug", productSlug);
    return NextResponse.redirect(redirectUrl, { status: 303 });
  }
}
