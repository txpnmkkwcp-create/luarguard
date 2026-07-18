import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { requireBuyer, formatPanel, fail, now } from "@/lib/api-helpers";

// PUT /api/dashboard/me/panel/script — update panel script
export async function PUT(request: NextRequest) {
  const ctx = await requireBuyer(request);
  if (ctx instanceof NextResponse) return ctx;

  if (!ctx.key!.panelId) {
    return fail(400, "No panel assigned to your key");
  }

  try {
    const body = await request.json();
    const { lua_script } = body as { lua_script?: string };

    if (typeof lua_script !== "string") {
      return fail(400, "lua_script is required");
    }

    const panel = await db.panel.update({
      where: { id: ctx.key!.panelId! },
      data: { luaScript: lua_script, updatedAt: now() },
    });

    return NextResponse.json({ panel: formatPanel(panel) });
  } catch {
    return fail(404, "Panel not found");
  }
}