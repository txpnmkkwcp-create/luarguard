import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";

// POST /api/dashboard/admin/guilds/[id]/leave — stub
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  // Stub: no Discord bot running
  return NextResponse.json({ ok: true });
}