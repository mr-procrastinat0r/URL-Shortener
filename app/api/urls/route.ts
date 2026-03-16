import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const shortCodesParam = searchParams.get("shortCodes");
    const shortCodes = shortCodesParam
      ? shortCodesParam.split(",").map((s) => s.trim()).filter(Boolean)
      : null;

    if (shortCodes?.length) {
      const urls = await prisma.url.findMany({
        where: { shortCode: { in: shortCodes } },
        include: {
          _count: { select: { clicks: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json(
        urls.map((u) => ({
          id: u.id,
          longUrl: u.longUrl,
          shortCode: u.shortCode,
          clicks: u._count.clicks,
          createdAt: u.createdAt,
        }))
      );
    }

    const urls = await prisma.url.findMany({
      include: { _count: { select: { clicks: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(
      urls.map((u) => ({
        id: u.id,
        longUrl: u.longUrl,
        shortCode: u.shortCode,
        clicks: u._count.clicks,
        createdAt: u.createdAt,
      }))
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch URLs" },
      { status: 500 }
    );
  }
}
