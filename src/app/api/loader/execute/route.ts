import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { now } from "@/lib/api-helpers";

// POST /api/loader/execute — Validates a license key and returns the panel Lua script
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { panelId, scriptKey, hwid, ip } = body as {
      panelId?: number;
      scriptKey?: string;
      hwid?: string;
      ip?: string;
    };

    if (!panelId || !scriptKey || !hwid) {
      return NextResponse.json(
        { allowed: false, reason: "missing_fields" },
        {
          status: 200,
          headers: { "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    // Check panel exists and is active
    const panel = await db.panel.findUnique({ where: { id: panelId } });
    if (!panel || panel.status !== "active") {
      await db.execution.create({
        data: { panelId, discordUserId: "script_key", hwid, ip, status: "denied", reason: "panel_inactive" },
      });
      return NextResponse.json(
        { allowed: false, reason: "panel_inactive" },
        {
          status: 200,
          headers: { "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    // Look up the license key
    const licenseKey = await db.licenseKey.findUnique({
      where: { key: scriptKey },
    });

    if (!licenseKey || licenseKey.panelId !== panelId) {
      await db.execution.create({
        data: { panelId, discordUserId: "script_key", hwid, ip, status: "denied", reason: "invalid_key" },
      });
      return NextResponse.json(
        { allowed: false, reason: "invalid_key" },
        {
          status: 200,
          headers: { "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    if (licenseKey.status === "revoked" || licenseKey.status === "expired") {
      await db.execution.create({
        data: { panelId, discordUserId: licenseKey.discordUserId ?? "script_key", hwid, ip, status: "denied", reason: "key_invalid" },
      });
      return NextResponse.json(
        { allowed: false, reason: "key_invalid" },
        {
          status: 200,
          headers: { "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    // Check expiry
    if (licenseKey.expiresAt && new Date() > licenseKey.expiresAt) {
      await db.licenseKey.update({ where: { id: licenseKey.id }, data: { status: "expired" } });
      await db.execution.create({
        data: { panelId, discordUserId: licenseKey.discordUserId ?? "script_key", hwid, ip, status: "denied", reason: "expired" },
      });
      return NextResponse.json(
        { allowed: false, reason: "expired" },
        {
          status: 200,
          headers: { "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    // HWID lock — if a HWID is already set, it must match
    if (licenseKey.hwid && licenseKey.hwid !== hwid) {
      await db.execution.create({
        data: { panelId, discordUserId: licenseKey.discordUserId ?? "script_key", hwid, ip, status: "denied", reason: "hwid_mismatch" },
      });
      return NextResponse.json(
        { allowed: false, reason: "hwid_mismatch" },
        {
          status: 200,
          headers: { "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    // Lock HWID on first use
    if (!licenseKey.hwid) {
      await db.licenseKey.update({
        where: { id: licenseKey.id },
        data: { hwid, lastUsedAt: now() },
      });
    } else {
      await db.licenseKey.update({
        where: { id: licenseKey.id },
        data: { lastUsedAt: now() },
      });
    }

    // Log successful execution
    await db.execution.create({
      data: {
        panelId,
        discordUserId: licenseKey.discordUserId ?? "script_key",
        hwid,
        ip,
        status: "allowed",
      },
    });

    return NextResponse.json(
      {
        allowed: true,
        script: panel.luaScript ?? "",
      },
      {
        status: 200,
        headers: { "Access-Control-Allow-Origin": "*" },
      }
    );
  } catch {
    return NextResponse.json(
      { allowed: false, reason: "server_error" },
      {
        status: 500,
        headers: { "Access-Control-Allow-Origin": "*" },
      }
    );
  }
}

// Handle CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}