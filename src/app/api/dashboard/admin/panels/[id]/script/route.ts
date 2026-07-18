import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { requireAdmin, formatPanel, fail, now } from "@/lib/api-helpers";

// PUT /api/dashboard/admin/panels/[id]/script — update panel script
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  const { id } = await params;
  const panelId = parseInt(id, 10);
  if (isNaN(panelId)) {
    return fail(400, "Invalid panel ID");
  }

  try {
    const body = await request.json();
    const { lua_script } = body as { lua_script?: string };

    if (typeof lua_script !== "string") {
      return fail(400, "lua_script is required");
    }

    const panel = await db.panel.update({
      where: { id: panelId },
      data: { luaScript: lua_script, updatedAt: now() },
    });

    return NextResponse.json({ panel: formatPanel(panel) });
  } catch {
    return fail(404, "Panel not found");
  }
}