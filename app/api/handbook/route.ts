import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/db";
import { handbookEntries } from "@/lib/db/schema";

export async function GET() {
  try {
    const db = getDb();
    const entries = await db
      .select()
      .from(handbookEntries)
      .orderBy(desc(handbookEntries.createdAt));

    return NextResponse.json({
      entries: entries.map((e) => ({
        ...e,
        categories: JSON.parse(e.categories) as string[],
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to get handbook" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title, content, categories, sourceProblemSlug, sourceFeedbackId } =
      await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "title and content are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = uuidv4();
    const now = new Date();

    await db.insert(handbookEntries).values({
      id,
      title,
      content,
      categories: JSON.stringify(categories ?? []),
      sourceProblemSlug: sourceProblemSlug ?? null,
      sourceFeedbackId: sourceFeedbackId ?? null,
      createdAt: now,
    });

    return NextResponse.json({ id, title, createdAt: now });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to add entry" },
      { status: 500 }
    );
  }
}
