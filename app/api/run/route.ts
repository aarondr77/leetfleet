import { NextRequest, NextResponse } from "next/server";
import { getProblemBySlug } from "@/lib/problems/parser";
import { runProblemTests } from "@/lib/runner/python";

export async function POST(request: NextRequest) {
  try {
    const { slug, code } = await request.json();

    if (!slug || !code) {
      return NextResponse.json(
        { error: "slug and code are required" },
        { status: 400 }
      );
    }

    const problem = await getProblemBySlug(slug);
    if (!problem) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    const result = await runProblemTests(problem, code);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Run failed" },
      { status: 500 }
    );
  }
}
