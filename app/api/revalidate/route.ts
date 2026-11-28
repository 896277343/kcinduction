import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getPublishedLocales } from "@/lib/i18n/config";

export const maxDuration = 30;

/**
 * WordPress webhook handler for content revalidation
 * Receives notifications from WordPress and invalidates only affected content.
 */

export async function POST(request: NextRequest) {
  const configuredSecret = process.env.WORDPRESS_WEBHOOK_SECRET;
  if (!configuredSecret) {
    console.error("WordPress webhook secret is not configured");
    return NextResponse.json({ message: "Webhook is not configured" }, { status: 503 });
  }
  const providedSecret = request.headers.get("x-webhook-secret") ?? "";
  const expected = Buffer.from(configuredSecret);
  const provided = Buffer.from(providedSecret);
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return NextResponse.json({ message: "Invalid webhook secret" }, { status: 401 });
  }

  try {
    const parsedBody: unknown = await request.json();
    if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
      return NextResponse.json({ message: "Invalid webhook payload" }, { status: 400 });
    }
    const requestBody = parsedBody as Record<string, unknown>;
    // The packaged WordPress plugin sends { type, data }; older integrations
    // send flat { contentType, contentId, contentSlug, contentPath }.
    const data = requestBody.data && typeof requestBody.data === "object"
      ? requestBody.data as Record<string, unknown>
      : {};
    const rawContentType = requestBody.contentType ?? requestBody.type;
    const contentType = rawContentType === "post" && data.type === "page" ? "page" : rawContentType;
    const contentId = requestBody.contentId ?? data.id;
    const contentSlug = requestBody.contentSlug ?? data.slug;
    const contentPath = requestBody.contentPath ?? data.path;

    if (typeof contentType !== "string" || !contentType) {
      return NextResponse.json(
        { message: "Missing content type" },
        { status: 400 }
      );
    }

    try {
      console.log(
        `Revalidating content: ${contentType}${
          contentId ? ` (ID: ${contentId})` : ""
        }`
      );

      if (contentType !== "test") revalidateTag("wordpress", { expire: 0 });

      // Full refresh is reserved for explicit global/translation changes.
      if (["all", "site", "settings", "menu", "translation", "translations"].includes(contentType)) {
        for (const locale of getPublishedLocales()) {
          revalidateTag(`transposh-${locale}`, { expire: 0 });
        }
        revalidatePath("/", "layout");
      }

      if (contentType === "post") {
        revalidateTag("posts", { expire: 0 });
        if (contentId) {
          revalidateTag(`post-${contentId}`, { expire: 0 });
        }
        if (contentSlug) {
          revalidateTag(`post-slug-${contentSlug}`, { expire: 0 });
          revalidatePath(`/posts/${contentSlug}`);
        }
        // Clear all post pages when any post changes
        revalidateTag("posts-page-1", { expire: 0 });
        revalidatePath("/posts");
      } else if (contentType === "page") {
        revalidateTag("pages", { expire: 0 });
        if (contentId) revalidateTag(`page-${contentId}`, { expire: 0 });
      } else if (contentType === "term") {
        revalidateTag("categories", { expire: 0 });
        revalidateTag("tags", { expire: 0 });
      } else if (contentType === "category") {
        revalidateTag("categories", { expire: 0 });
        if (contentId) {
          revalidateTag(`posts-category-${contentId}`, { expire: 0 });
          revalidateTag(`category-${contentId}`, { expire: 0 });
        }
      } else if (contentType === "tag") {
        revalidateTag("tags", { expire: 0 });
        if (contentId) {
          revalidateTag(`posts-tag-${contentId}`, { expire: 0 });
          revalidateTag(`tag-${contentId}`, { expire: 0 });
        }
      } else if (contentType === "author" || contentType === "user") {
        revalidateTag("authors", { expire: 0 });
        if (contentId) {
          revalidateTag(`posts-author-${contentId}`, { expire: 0 });
          revalidateTag(`author-${contentId}`, { expire: 0 });
        }
      }

      if (typeof contentPath === "string" && contentPath.startsWith("/") && !contentPath.startsWith("//")) {
        revalidatePath(contentPath);
      }

      return NextResponse.json({
        revalidated: true,
        message: `Revalidated ${contentType}${
          contentId ? ` (ID: ${contentId})` : ""
        } and related content`,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error revalidating path:", error);
      return NextResponse.json(
        {
          revalidated: false,
          message: "Failed to revalidate site",
          error: (error as Error).message,
          timestamp: new Date().toISOString(),
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Revalidation error:", error);
    return NextResponse.json(
      {
        message: "Error revalidating content",
        error: (error as Error).message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
