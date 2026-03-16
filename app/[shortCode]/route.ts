import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  const { shortCode } = await params;
  if (!shortCode) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const url = await prisma.url.findUnique({
    where: { shortCode },
  });

  if (!url) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const referrer = request.headers.get("referer") ?? undefined;
  const userAgent = request.headers.get("user-agent") ?? undefined;

  await prisma.click.create({
    data: {
      urlId: url.id,
      referrer,
      userAgent,
    },
  });

  return NextResponse.redirect(url.longUrl, 302);
}
