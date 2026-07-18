import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import {
  ADMIN_KEY,
  SESSION_DURATION_MS,
  generateToken,
  getClientIp,
  isLockedOut,
  recordAttempt,
  cleanupOldAttempts,
  now,
  iso,
  fail,
} from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key } = body as { key?: string };
    const ip = getClientIp(request);

    if (typeof key !== "string" || !key.trim()) {
      return fail(400, "Key is required");
    }

    const normalizedKey = key.trim();

    // Rate-limit check
    if (await isLockedOut(normalizedKey, ip)) {
      return fail(429, "Too many attempts, try again later");
    }

    await cleanupOldAttempts();

    // Admin key check (hardcoded, never stored in DB)
    if (normalizedKey === ADMIN_KEY) {
      await recordAttempt(normalizedKey, ip, true);
      const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
      const session = await db.dashboardSession.create({
        data: {
          token: generateToken(),
          keyId: null,
          role: "admin",
          expiresAt,
        },
      });
      return NextResponse.json({
        token: session.token,
        role: "admin",
        expires_at: iso(expiresAt),
      });
    }

    // Buyer key lookup
    const keyRow = await db.dashboardKey.findUnique({
      where: { key: normalizedKey },
    });

    if (
      !keyRow ||
      keyRow.status !== "active" ||
      keyRow.usedAt !== null ||
      new Date() > keyRow.expiresAt
    ) {
      await recordAttempt(normalizedKey, ip, false);
      return fail(401, "Invalid, expired, or already used key");
    }

    // Mark key as used
    await db.dashboardKey.update({
      where: { id: keyRow.id },
      data: { usedAt: now() },
    });

    await recordAttempt(normalizedKey, ip, true);

    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    const session = await db.dashboardSession.create({
      data: {
        token: generateToken(),
        keyId: keyRow.id,
        role: "buyer",
        expiresAt,
      },
    });

    return NextResponse.json({
      token: session.token,
      role: "buyer",
      plan: keyRow.plan,
      key_id: keyRow.id,
      expires_at: iso(expiresAt),
    });
  } catch {
    return fail(500, "Internal server error");
  }
}