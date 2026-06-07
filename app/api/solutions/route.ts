import { NextRequest, NextResponse } from "next/server";
import { getSolution, saveSolution } from "@/lib/solutions/storage";

export async function GET(request: NextRequest) {
  try {
    const problemSlug = request.nextUrl.searchParams.get("problemSlug");
    if (!problemSlug) {
      return NextResponse.json(
        { error: "problemSlug is required" },
        { status: 400 }
      );
    }

    const solution = getSolution(problemSlug);
    return NextResponse.json({ solution });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to get solution" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { problemSlug, code } = await request.json();

    if (!problemSlug || code === undefined || code === null) {
      return NextResponse.json(
        { error: "problemSlug and code are required" },
        { status: 400 }
      );
    }

    const solution = saveSolution(problemSlug, code);
    return NextResponse.json({
      problemSlug,
      updatedAt: solution.updatedAt,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save solution" },
      { status: 500 }
    );
  }
}
