import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createDistractionSchema, validateRequest } from "@/lib/validations";
import { withAuthAndRateLimit, getEndpointTypeFromPath } from "@/lib/api-middleware";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  try {
    // Check authentication and rate limiting
    const authResult = await withAuthAndRateLimit(req, "default");
    if ('unauthorized' in authResult || 'limited' in authResult) {
      return authResult.response;
    }

    const validation = await validateRequest(req, createDistractionSchema);
    if (validation.error) {
      return Response.json({ error: validation.error.message }, { status: validation.error.status });
    }

    const { type, note, duration } = validation.data!;

    const entry = await db.distractionLog.create({
      data: {
        userId: authResult.userId!,
        type: type || "other",
        note: note?.slice(0, 200) || null,
        duration: duration || null,
      },
    });

    return Response.json(entry);
  } catch (error) {
    logger.apiError("/api/distraction", error, authResult.userId);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const authResult = await withAuthAndRateLimit(req, "default");
    if ('unauthorized' in authResult || 'limited' in authResult) {
      return authResult.response;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const entries = await db.distractionLog.findMany({
      where: {
        userId: authResult.userId!,
        createdAt: { gte: today },
      },
      orderBy: { createdAt: "desc" },
    });

    // Get stats
    const stats = await db.distractionLog.groupBy({
      by: ["type"],
      where: {
        userId: authResult.userId!,
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      _count: true,
    });

    return Response.json({ entries, stats });
  } catch (error) {
    logger.apiError("/api/distraction", error, authResult.userId);
    return Response.json({ entries: [], stats: [] }, { status: 200 });
  }
}
