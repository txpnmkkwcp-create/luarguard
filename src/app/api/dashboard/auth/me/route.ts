import { NextRequest, NextResponse } from "next/server";
import { requireSession, iso, fail } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  const ctx = await requireSession(request);
  if (ctx instanceof NextResponse) return ctx;

  return NextResponse.json({
    role: ctx.session.role,
    plan: ctx.key?.plan ?? "admin",
    expires_at: iso(ctx.session.expiresAt),
    key: ctx.key
      ? {
          id: ctx.key.id,
          status: ctx.key.status,
          expires_at: iso(ctx.key.expiresAt),
        }
      : null,
  });
}