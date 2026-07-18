import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { requireAdmin, formatPanel, fail, now } from "@/lib/api-helpers";

// GET /api/dashboard/admin/panels — list all panels
export async function GET(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  const panels = await db.panel.findMany({
    select: {
      id: true,
      name: true,
      status: true,
      guildId: true,
      luaScript: true,
    },
  });

  return NextResponse.json({ panels: panels.map(formatPanel) });
}

// POST /api/dashboard/admin/panels — create panel
export async function POST(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  try {
    const body = await request.json();
    const { name, lua_script } = body as { name?: string; lua_script?: string };

    if (!name || typeof name !== "string" || !name.trim()) {
      return fail(400, "Panel name is required");
    }

    const panel = await db.panel.create({
      data: {
        name: name.trim(),
        luaScript: typeof lua_script === "string" ? lua_script : null,
        status: "active",
      },
    });

    return NextResponse.json({ panel: formatPanel(panel) });
  } catch {
    return fail(500, "Internal server error");
  }
}