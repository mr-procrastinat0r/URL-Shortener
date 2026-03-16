import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  try {
    const { shortCode } = await params;
    if (!shortCode) {
      return NextResponse.json(
        { error: "Short code required" },
        { status: 400 }
      );
    }

    const url = await prisma.url.findUnique({
      where: { shortCode },
      include: {
        clicks: {
          orderBy: { clickedAt: "desc" },
          take: 100,
        },
      },
    });

    if (!url) {
      return NextResponse.json(
        { error: "Short URL not found" },
        { status: 404 }
      );
    }

    const totalClicks = url.clicks.length;
    const byDay: Record<string, number> = {};
    const byReferrer: Record<string, number> = {};

    for (const click of url.clicks) {
      const day = click.clickedAt.toISOString().slice(0, 10);
      byDay[day] = (byDay[day] || 0) + 1;
      const ref = click.referrer || "Direct";
      byReferrer[ref] = (byReferrer[ref] || 0) + 1;
    }

    return NextResponse.json({
      shortCode: url.shortCode,
      longUrl: url.longUrl,
      totalClicks,
      createdAt: url.createdAt,
      byDay: Object.entries(byDay).map(([date, count]) => ({ date, count })),
      byReferrer: Object.entries(byReferrer).map(([referrer, count]) => ({
        referrer,
        count,
      })),
      recentClicks: url.clicks.slice(0, 20).map((c) => ({
        clickedAt: c.clickedAt,
        referrer: c.referrer,
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
