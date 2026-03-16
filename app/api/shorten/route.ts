import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  generateSlugFromUrl,
  ensureUniqueSlug,
} from "@/lib/nlp-slug";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const longUrl = body?.url?.trim();
    const customSlug = body?.customSlug?.trim();

    if (!longUrl) {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      );
    }

    let parsed: URL;
    try {
      parsed = new URL(longUrl);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL" },
        { status: 400 }
      );
    }

    const normalizedUrl = parsed.toString();
    const existingCodes = new Set(
      (await prisma.url.findMany({ select: { shortCode: true } })).map(
        (u) => u.shortCode
      )
    );

    let shortCode: string;
    if (customSlug) {
      const slug = customSlug.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "link";
      shortCode = ensureUniqueSlug(slug, existingCodes);
    } else {
      const baseSlug = generateSlugFromUrl(normalizedUrl);
      shortCode = ensureUniqueSlug(baseSlug, existingCodes);
    }

    const url = await prisma.url.create({
      data: {
        longUrl: normalizedUrl,
        shortCode,
      },
    });

    return NextResponse.json({
      id: url.id,
      longUrl: url.longUrl,
      shortCode: url.shortCode,
      shortUrl: `${getBaseUrl(request)}/${url.shortCode}`,
      createdAt: url.createdAt,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create short URL" },
      { status: 500 }
    );
  }
}

function getBaseUrl(request: NextRequest): string {
  const host = request.headers.get("host") || "localhost:3000";
  const proto = request.headers.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}
