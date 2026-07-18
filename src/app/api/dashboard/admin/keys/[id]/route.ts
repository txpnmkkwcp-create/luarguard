import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { requireAdmin, fail, now } from "@/lib/api-helpers";

// DELETE /api/dashboard/admin/keys/[id] — revoke key
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ctx = await requireAdmin(request);
  if (ctx instanceof NextResponse) return ctx;

  const { id } = await params;
  const keyId = parseInt(id, 10);
  if (isNaN(keyId)) {
    return fail(400, "Invalid key ID");
  }

  try {
    await db.dashboardKey.update({
      where: { id: keyId },
      data: { status: "revoked", revokedAt: now() },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return fail(404, "Key not found");
  }
}