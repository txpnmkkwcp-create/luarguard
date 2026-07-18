import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { requireBuyer, iso } from "@/lib/api-helpers";

// GET /api/dashboard/me/panel/logs — panel logs
export async function GET(request: NextRequest) {
  const ctx = await requireBuyer(request);
  if (ctx instanceof NextResponse) return ctx;

  // Find the guild for the buyer's panel
  let guildId: string | null = null;
  if (ctx.key!.panelId) {
    const panel = await db.panel.findUnique({
      where: { id: ctx.key!.panelId! },
      select: { guildId: true },
    });
    guildId = panel?.guildId ?? null;
  }

  const logs = guildId
    ? await db.log.findMany({
        where: { guildId },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return NextResponse.json({
    logs: logs.map((l) => ({
      id: l.id,
      event: l.eventType ?? "",
      description: l.description ?? "",
      created_at: iso(l.createdAt),
    })),
  });
}