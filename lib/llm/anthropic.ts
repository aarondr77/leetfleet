import Anthropic from "@anthropic-ai/sdk";
import {
  buildFeedbackPrompt,
  parseFeedbackResponse,
  type FeedbackResponse,
  type SnapshotForPrompt,
} from "./prompts";
import type { Problem } from "@/lib/problems/parser";
import type { TestResult } from "@/lib/runner/python";

const DEFAULT_MODEL = "claude-sonnet-4-20250514";

export function getAnthropicClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set in environment");
  }
  return new Anthropic({ apiKey });
}

export function getModel(): string {
  return process.env.ANTHROPIC_MODEL ?? DEFAULT_MODEL;
}

export async function getFeedback(
  problem: Problem,
  snapshots: SnapshotForPrompt[],
  finalCode: string,
  testResults?: TestResult[]
): Promise<{ feedback: FeedbackResponse; prompt: string; model: string }> {
  const client = getAnthropicClient();
  const model = getModel();
  const prompt = buildFeedbackPrompt(
    problem,
    snapshots,
    finalCode,
    testResults
  );

  const response = await client.messages.create({
    model,
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Anthropic");
  }

  const feedback = parseFeedbackResponse(textBlock.text);
  return { feedback, prompt, model };
}
