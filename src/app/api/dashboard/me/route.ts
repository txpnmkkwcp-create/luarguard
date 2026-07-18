import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { requireBuyer, formatPanel, iso, fail } from "@/lib/api-helpers";

// GET /api/dashboard/me — buyer profile
export async function GET(request: NextRequest) {
  const ctx = await requireBuyer(request);
  if (ctx instanceof NextResponse) return ctx;

  let panel: {
    id: number;
    name: string;
    status: string;
    luaScript: string | null;
  } | null = null;

  if (ctx.key!.panelId) {
    panel = await db.panel.findUnique({
      where: { id: ctx.key!.panelId! },
      select: {
        id: true,
        name: true,
        status: true,
        luaScript: true,
      },
    });
  }

  return NextResponse.json({
    plan: ctx.key!.plan,
    key: {
      id: ctx.key!.id,
      status: ctx.key!.status,
      expires_at: iso(ctx.key!.expiresAt),
    },
    panel: panel ? formatPanel(panel) : null,
  });
}