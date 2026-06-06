import type { Problem } from "@/lib/problems/parser";
import type { TestResult } from "@/lib/runner/python";

export interface SnapshotForPrompt {
  sequence: number;
  code: string;
  note: string | null;
  createdAt: Date;
  minutesFromStart: number;
}

export interface FeedbackResponse {
  approach_analysis: string;
  evolution_narrative: string;
  repetitive_mistakes: string[];
  frameworks_to_memorize: {
    title: string;
    pattern: string;
    when_to_use: string;
    steps: string[];
  }[];
  specific_improvements: string[];
  overall_grade: "developing" | "solid" | "strong";
}

export function buildFeedbackPrompt(
  problem: Problem,
  snapshots: SnapshotForPrompt[],
  finalCode: string,
  testResults?: TestResult[]
): string {
  const snapshotText = snapshots
    .map(
      (s) =>
        `### Snapshot ${s.sequence} (T+${s.minutesFromStart}min)\n` +
        (s.note ? `Note: ${s.note}\n` : "") +
        `\`\`\`python\n${s.code}\n\`\`\``
    )
    .join("\n\n");

  const testText =
    testResults && testResults.length > 0
      ? `\n## Test Results\n${JSON.stringify(testResults, null, 2)}`
      : "";

  return `You are a personal coding tutor analyzing how a student approached a LeetCode-style problem. Focus on their **problem-solving process**, not just the final answer.

## Problem: ${problem.title}
Difficulty: ${problem.difficulty}
Categories: ${problem.categories.join(", ")}

${problem.body}

## Code Snapshots (chronological)
${snapshotText || "No snapshots were taken."}

## Final Code
\`\`\`python
${finalCode}
\`\`\`
${testText}

## Your Task
Analyze the student's approach evolution across snapshots. Identify repetitive mistakes, mental model gaps, and patterns they should internalize.

Respond with ONLY valid JSON matching this schema (no markdown fences):
{
  "approach_analysis": "string - overall assessment of their approach",
  "evolution_narrative": "string - how their thinking evolved across snapshots",
  "repetitive_mistakes": ["string"],
  "frameworks_to_memorize": [
    {
      "title": "string",
      "pattern": "string",
      "when_to_use": "string",
      "steps": ["string"]
    }
  ],
  "specific_improvements": ["string"],
  "overall_grade": "developing" | "solid" | "strong"
}`;
}

export function parseFeedbackResponse(text: string): FeedbackResponse {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned) as FeedbackResponse;
}
