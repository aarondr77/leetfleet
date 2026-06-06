import { NextRequest, NextResponse } from "next/server";
import { eq, asc } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/db";
import { snapshots } from "@/lib/db/schema";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, code, note } = await request.json();

    if (!sessionId || !code) {
      return NextResponse.json(
        { error: "sessionId and code are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = await db
      .select()
      .from(snapshots)
      .where(eq(snapshots.sessionId, sessionId));

    const sequence = existing.length + 1;
    const id = uuidv4();
    const now = new Date();

    await db.insert(snapshots).values({
      id,
      sessionId,
      sequence,
      code,
      note: note ?? null,
      createdAt: now,
    });

    return NextResponse.json({ id, sessionId, sequence, note, createdAt: now });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create snapshot" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(snapshots)
      .where(eq(snapshots.sessionId, sessionId))
      .orderBy(asc(snapshots.sequence));

    return NextResponse.json({ snapshots: rows });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to get snapshots" },
      { status: 500 }
    );
  }
}
