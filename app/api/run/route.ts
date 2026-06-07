import { NextRequest, NextResponse } from "next/server";
import { getProblemBySlug, type TestCase } from "@/lib/problems/parser";
import { runProblemTests } from "@/lib/runner/python";

function isValidTestCase(value: unknown): value is TestCase {
  if (!value || typeof value !== "object") return false;
  const tc = value as TestCase;
  return (
    tc.input !== null &&
    typeof tc.input === "object" &&
    !Array.isArray(tc.input) &&
    "expected" in tc
  );
}

export async function POST(request: NextRequest) {
  try {
    const { slug, code, customTestCases } = await request.json();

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

    let extra: TestCase[] = [];
    if (customTestCases !== undefined) {
      if (!Array.isArray(customTestCases)) {
        return NextResponse.json(
          { error: "customTestCases must be an array" },
          { status: 400 }
        );
      }
      if (!customTestCases.every(isValidTestCase)) {
        return NextResponse.json(
          { error: "Each custom test case needs input and expected fields" },
          { status: 400 }
        );
      }
      extra = customTestCases;
    }

    const result = await runProblemTests(problem, code, extra);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Run failed" },
      { status: 500 }
    );
  }
}
