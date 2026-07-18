import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { requireAdmin, formatKeyForAdmin, PLANS, KEY_EXPIRY_MS, generateKey, fail } from "@/lib/api-helpers";

// GET /api/dashboard/admin/keys — list dashboard keys
export async function GET(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  const keys = await db.dashboardKey.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ keys: keys.map(formatKeyForAdmin) });
}

// POST /api/dashboard/admin/keys — generate dashboard key
export async function POST(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  try {
    const body = await request.json();
    const { panel_id, plan: planName } = body as {
      panel_id?: number | null;
      plan?: string;
    };

    const plan = PLANS[planName ?? "free"] ?? PLANS.free;
    const rawKey = generateKey();

    const key = await db.dashboardKey.create({
      data: {
        key: rawKey,
        role: "buyer",
        plan: plan.name,
        status: "active",
        panelId: panel_id ?? null,
        expiresAt: new Date(Date.now() + KEY_EXPIRY_MS),
        createdBy: "admin",
      },
    });

    return NextResponse.json({
      key: formatKeyForAdmin(key),
      plan: { name: plan.name, label: plan.label, maxLicenseKeys: plan.maxLicenseKeys },
    });
  } catch {
    return fail(500, "Internal server error");
  }
}