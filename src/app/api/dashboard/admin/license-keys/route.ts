import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { requireAdmin, iso, fail, generateKey } from "@/lib/api-helpers";

// GET /api/dashboard/admin/license-keys — list license keys (optionally filtered by panel)
export async function GET(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  const { searchParams } = new URL(request.url);
  const panelId = searchParams.get("panel_id") ? parseInt(searchParams.get("panel_id")!, 10) : undefined;

  const keys = await db.licenseKey.findMany({
    where: panelId ? { panelId } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    license_keys: keys.map((k) => ({
      id: k.id,
      key: k.key,
      panel_id: k.panelId,
      plan: k.plan,
      status: k.status,
      hwid: k.hwid ?? null,
      discord_user_id: k.discordUserId ?? null,
      discord_guild_id: k.discordGuildId ?? null,
      created_at: iso(k.createdAt),
      expires_at: iso(k.expiresAt),
      last_used_at: iso(k.lastUsedAt),
    })),
  });
}

// POST /api/dashboard/admin/license-keys — generate license keys for a panel
export async function POST(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  try {
    const body = await request.json();
    const { panel_id, count, plan } = body as {
      panel_id?: number;
      count?: number;
      plan?: string;
    };

    if (!panel_id || isNaN(panel_id)) {
      return fail(400, "panel_id is required");
    }

    const panel = await db.panel.findUnique({ where: { id: panel_id } });
    if (!panel) {
      return fail(404, "Panel not found");
    }

    const numKeys = Math.min(Math.max(count ?? 1, 1), 500);
    const createdKeys = [];

    for (let i = 0; i < numKeys; i++) {
      const rawKey = generateKey();
      const key = await db.licenseKey.create({
        data: {
          key: rawKey,
          panelId: panel_id,
          plan: plan ?? "free",
          status: "active",
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
      });
      createdKeys.push({
        id: key.id,
        key: key.key,
        panel_id: key.panelId,
        plan: key.plan,
        status: key.status,
        created_at: iso(key.createdAt),
        expires_at: iso(key.expiresAt),
      });
    }

    return NextResponse.json({ license_keys: createdKeys, count: createdKeys.length });
  } catch {
    return fail(500, "Internal server error");
  }
}