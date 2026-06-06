import { NextRequest, NextResponse } from "next/server";
import { eq, asc } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/db";
import { feedbackRuns, sessions, snapshots } from "@/lib/db/schema";
import { getProblemBySlug } from "@/lib/problems/parser";
import { getFeedback } from "@/lib/llm/anthropic";
import type { SnapshotForPrompt } from "@/lib/llm/prompts";
import type { TestResult } from "@/lib/runner/python";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, finalCode, testResults } = (await request.json()) as {
      sessionId: string;
      finalCode: string;
      testResults?: TestResult[];
    };

    if (!sessionId || !finalCode) {
      return NextResponse.json(
        { error: "sessionId and finalCode are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId));

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const problem = await getProblemBySlug(session.problemSlug);
    if (!problem) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    const snapshotRows = await db
      .select()
      .from(snapshots)
      .where(eq(snapshots.sessionId, sessionId))
      .orderBy(asc(snapshots.sequence));

    const startTime = session.startedAt.getTime();
    const snapshotsForPrompt: SnapshotForPrompt[] = snapshotRows.map((s) => ({
      sequence: s.sequence,
      code: s.code,
      note: s.note,
      createdAt: s.createdAt,
      minutesFromStart: Math.round(
        (s.createdAt.getTime() - startTime) / 60000
      ),
    }));

    const { feedback, prompt, model } = await getFeedback(
      problem,
      snapshotsForPrompt,
      finalCode,
      testResults
    );

    const feedbackId = uuidv4();
    const now = new Date();

    await db.insert(feedbackRuns).values({
      id: feedbackId,
      sessionId,
      problemSlug: session.problemSlug,
      model,
      prompt,
      response: JSON.stringify(feedback),
      createdAt: now,
    });

    return NextResponse.json({ id: feedbackId, feedback, model });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Feedback failed" },
      { status: 500 }
    );
  }
}
