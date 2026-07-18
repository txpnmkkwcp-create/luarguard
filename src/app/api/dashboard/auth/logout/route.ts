import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { extractToken } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const token = extractToken(request);
  if (token) {
    await db.dashboardSession.deleteMany({
      where: { token },
    });
  }
  return NextResponse.json({ ok: true });
}