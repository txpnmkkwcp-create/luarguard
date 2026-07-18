import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";

// ── Constants ──────────────────────────────────────────────────────────────────

export const ADMIN_KEY = "mnbvcxyää";

export const PLANS: Record<string, { name: string; label: string; maxLicenseKeys: number }> = {
  free: { name: "free", label: "Free", maxLicenseKeys: 50 },
  basic: { name: "basic", label: "Basic", maxLicenseKeys: 300 },
  pro: { name: "pro", label: "Pro", maxLicenseKeys: 700 },
  premium: { name: "premium", label: "Premium", maxLicenseKeys: 1250 },
  enterprise: { name: "enterprise", label: "Enterprise", maxLicenseKeys: -1 },
};

export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const KEY_EXPIRY_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const LOADER_DOMAIN = "https://luarguard.xyz";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SessionContext {
  session: {
    id: number;
    token: string;
    keyId: number | null;
    role: string;
    expiresAt: Date;
  };
  key: {
    id: number;
    plan: string;
    status: string;
    expiresAt: Date;
    panelId: number | null;
  } | null;
}

// ── Response Helpers ──────────────────────────────────────────────────────────

export function fail(status: number, message: string): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  // In Vercel serverless, x-real-ip is more reliable
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;
  return "unknown";
}

export function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function generateKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => chars[b % chars.length])
    .join("");
}

export function now(): Date {
  return new Date();
}

export function iso(d: Date | null): string | null {
  return d ? d.toISOString() : null;
}

// ── Auth Helpers ─────────────────────────────────────────────────────────────

export function extractToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}

export async function requireSession(
  request: NextRequest
): Promise<SessionContext | NextResponse> {
  const token = extractToken(request);
  if (!token) {
    return fail(401, "Missing or invalid authorization header");
  }

  const session = await db.dashboardSession.findUnique({
    where: { token },
    include: { key: true },
  });

  if (!session) {
    return fail(401, "Invalid session");
  }

  if (new Date() > session.expiresAt) {
    await db.dashboardSession.delete({ where: { id: session.id } });
    return fail(401, "Session expired");
  }

  // Check if underlying buyer key was revoked
  if (session.keyId && session.key?.status === "revoked") {
    await db.dashboardSession.delete({ where: { id: session.id } });
    return fail(401, "Key has been revoked");
  }

  return {
    session: {
      id: session.id,
      token: session.token,
      keyId: session.keyId,
      role: session.role,
      expiresAt: session.expiresAt,
    },
    key: session.key
      ? {
          id: session.key.id,
          plan: session.key.plan,
          status: session.key.status,
          expiresAt: session.key.expiresAt,
          panelId: session.key.panelId,
        }
      : null,
  };
}

export async function requireAdmin(
  request: NextRequest
): Promise<SessionContext | NextResponse> {
  const ctx = await requireSession(request);
  if (ctx instanceof NextResponse) return ctx;
  if (ctx.session.role !== "admin") {
    return fail(403, "Admin access required");
  }
  return ctx;
}

export async function requireBuyer(
  request: NextRequest
): Promise<SessionContext | NextResponse> {
  const ctx = await requireSession(request);
  if (ctx instanceof NextResponse) return ctx;
  if (ctx.session.role !== "buyer") {
    return fail(403, "Buyer access required");
  }
  if (!ctx.key) {
    return fail(403, "No key associated with this session");
  }
  return ctx;
}

// ── Rate Limiting ─────────────────────────────────────────────────────────────

export async function isLockedOut(key: string, ip: string): Promise<boolean> {
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS);
  const failedCount = await db.loginAttempt.count({
    where: {
      key,
      ip,
      success: false,
      createdAt: { gt: windowStart },
    },
  });
  return failedCount >= RATE_LIMIT_MAX;
}

export async function recordAttempt(key: string, ip: string, success: boolean): Promise<void> {
  await db.loginAttempt.create({
    data: { key, ip, success },
  });
}

export async function cleanupOldAttempts(): Promise<void> {
  const cutoff = new Date(Date.now() - RATE_LIMIT_WINDOW_MS * 2);
  await db.loginAttempt.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });
}

// ── Format Helpers (snake_case for API) ─────────────────────────────────────────

export function formatKeyForAdmin(k: {
  id: number;
  key: string;
  role: string;
  plan: string;
  status: string;
  panelId: number | null;
  createdAt: Date;
  expiresAt: Date;
  createdBy: string;
  revokedAt: Date | null;
  usedAt: Date | null;
  usedByGuildId: string | null;
}) {
  return {
    id: k.id,
    key: k.key,
    role: k.role,
    plan: k.plan,
    status: k.status,
    panel_id: k.panelId,
    created_at: iso(k.createdAt),
    expires_at: iso(k.expiresAt),
    created_by: k.createdBy,
    revoked_at: iso(k.revokedAt),
    used_at: iso(k.usedAt),
    used_by_guild_id: k.usedByGuildId,
  };
}

export function formatPanel(p: {
  id: number;
  name: string;
  status: string;
  guildId: string | null;
  luaScript: string | null;
}) {
  return {
    id: p.id,
    name: p.name,
    status: p.status,
    guild_id: p.guildId,
    lua_script: p.luaScript ?? "",
  };
}

// ── Loader Helpers ────────────────────────────────────────────────────────────

export function isBrowserRequest(request: NextRequest): boolean {
  const ua = (request.headers.get("user-agent") ?? "").toLowerCase();
  const browserSigs = ["mozilla", "chrome", "safari", "edge", "firefox", "opera", "brave", "vivaldi"];
  const executorSigs = ["roblox", "synapse", "krnl", "fluxus", "electron", "script-ware", "sw"];
  const looksBrowser = browserSigs.some((s) => ua.includes(s));
  const looksExecutor = executorSigs.some((s) => ua.includes(s));
  return looksBrowser && !looksExecutor;
}