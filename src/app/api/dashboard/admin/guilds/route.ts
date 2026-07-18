import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";

// GET /api/dashboard/admin/guilds — stub (no Discord bot running)
export async function GET(request: NextRequest) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  return NextResponse.json({ guilds: [] });
}