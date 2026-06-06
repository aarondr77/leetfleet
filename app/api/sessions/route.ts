import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/db";
import { sessions } from "@/lib/db/schema";

export async function POST(request: NextRequest) {
  try {
    const { problemSlug } = await request.json();
    if (!problemSlug) {
      return NextResponse.json(
        { error: "problemSlug is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = uuidv4();
    const now = new Date();

    await db.insert(sessions).values({
      id,
      problemSlug,
      startedAt: now,
      status: "active",
    });

    return NextResponse.json({ id, problemSlug, startedAt: now });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create session" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const problemSlug = request.nextUrl.searchParams.get("problemSlug");
    if (!problemSlug) {
      return NextResponse.json(
        { error: "problemSlug is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const activeSessions = await db
      .select()
      .from(sessions)
      .where(eq(sessions.problemSlug, problemSlug))
      .orderBy(sessions.startedAt);

    const active = activeSessions.filter((s) => s.status === "active").pop();
    return NextResponse.json({ session: active ?? null });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to get session" },
      { status: 500 }
    );
  }
}
