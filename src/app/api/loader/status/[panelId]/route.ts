import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";

// GET /api/loader/status/[panelId] — Public health check for a panel's loader
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ panelId: string }> }
) {
  const { panelId: panelIdStr } = await params;
  const panelId = parseInt(panelIdStr, 10);

  if (isNaN(panelId)) {
    return NextResponse.json(
      { active: false },
      { headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }

  const panel = await db.panel.findUnique({
    where: { id: panelId },
    select: { id: true, status: true, name: true },
  });

  return NextResponse.json(
    { active: !!panel && panel.status === "active", name: panel?.name ?? null },
    { headers: { "Access-Control-Allow-Origin": "*" } }
  );
}