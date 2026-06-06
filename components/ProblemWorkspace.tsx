"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CodeEditor from "./CodeEditor";
import TestResults from "./TestResults";
import SnapshotPanel, { type Snapshot } from "./SnapshotPanel";
import FeedbackPanel from "./FeedbackPanel";
import type { Problem } from "@/lib/problems/parser";
import type { RunResult } from "@/lib/runner/python";
import type { FeedbackResponse } from "@/lib/llm/prompts";

interface ProblemWorkspaceProps {
  problem: Problem;
}

type SidePanel = "snapshots" | "feedback" | "results";

export default function ProblemWorkspace({ problem }: ProblemWorkspaceProps) {
  const [code, setCode] = useState(problem.starterCode);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [feedback, setFeedback] = useState<FeedbackResponse | null>(null);
  const [feedbackId, setFeedbackId] = useState<string | null>(null);
  const [sidePanel, setSidePanel] = useState<SidePanel>("results");
  const [running, setRunning] = useState(false);
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const initSession = useCallback(async () => {
    const res = await fetch(`/api/sessions?problemSlug=${problem.slug}`);
    const data = await res.json();
    let id = data.session?.id;

    if (!id) {
      const createRes = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemSlug: problem.slug }),
      });
      const created = await createRes.json();
      id = created.id;
    }

    setSessionId(id);
    const snapRes = await fetch(`/api/snapshots?sessionId=${id}`);
    const snapData = await snapRes.json();
    setSnapshots(snapData.snapshots ?? []);
  }, [problem.slug]);

  useEffect(() => {
    initSession();
  }, [initSession]);

  const handleRun = async () => {
    setRunning(true);
    setSidePanel("results");
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: problem.slug, code }),
      });
      const data = await res.json();
      setRunResult(data);
    } finally {
      setRunning(false);
    }
  };

  const handleTakeSnapshot = async (note: string) => {
    if (!sessionId) return;
    setSnapshotLoading(true);
    try {
      const res = await fetch("/api/snapshots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, code, note: note || null }),
      });
      const data = await res.json();
      setSnapshots((prev) => [
        ...prev,
        {
          id: data.id,
          sequence: data.sequence,
          code,
          note: data.note,
          createdAt: data.createdAt,
        },
      ]);
      setSidePanel("snapshots");
    } finally {
      setSnapshotLoading(false);
    }
  };

  const handleGetFeedback = async () => {
    if (!sessionId) return;
    setFeedbackLoading(true);
    setSidePanel("feedback");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          finalCode: code,
          testResults: runResult?.results,
        }),
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      setFeedback(data.feedback);
      setFeedbackId(data.id);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleAddToHandbook = async (
    framework: FeedbackResponse["frameworks_to_memorize"][0]
  ) => {
    const content = [
      `**Pattern:** ${framework.pattern}`,
      `**When to use:** ${framework.when_to_use}`,
      "",
      "**Steps:**",
      ...framework.steps.map((s, i) => `${i + 1}. ${s}`),
    ].join("\n");

    await fetch("/api/handbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: framework.title,
        content,
        categories: problem.categories,
        sourceProblemSlug: problem.slug,
        sourceFeedbackId: feedbackId,
      }),
    });
  };

  const difficultyColor = {
    easy: "text-green-400 bg-green-950",
    medium: "text-yellow-400 bg-yellow-950",
    hard: "text-red-400 bg-red-950",
  }[problem.difficulty];

  return (
    <div className="flex h-screen flex-col bg-zinc-950 text-zinc-100">
      <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-2">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-200">
            ← Problems
          </Link>
          <h1 className="text-lg font-semibold">{problem.title}</h1>
          <span
            className={`rounded px-2 py-0.5 text-xs font-medium capitalize ${difficultyColor}`}
          >
            {problem.difficulty}
          </span>
          {problem.categories.map((cat) => (
            <span
              key={cat}
              className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400"
            >
              {cat}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={running}
            className="rounded bg-green-700 px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50"
          >
            {running ? "Running..." : "Run"}
          </button>
          <Link
            href="/handbook"
            className="rounded bg-zinc-800 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-700"
          >
            Handbook
          </Link>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-2/5 overflow-auto border-r border-zinc-800 p-6">
          <div
            className="prose prose-invert prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: problem.bodyHtml }}
          />
        </div>

        <div className="flex w-3/5 flex-col">
          <div className="flex-1 min-h-0">
            <CodeEditor value={code} onChange={setCode} />
          </div>

          <div className="flex h-64 border-t border-zinc-800">
            <div className="flex border-r border-zinc-800">
              {(
                [
                  ["results", "Results"],
                  ["snapshots", `Snapshots (${snapshots.length})`],
                  ["feedback", "Feedback"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSidePanel(key)}
                  className={`px-4 py-2 text-xs font-medium ${
                    sidePanel === key
                      ? "border-b-2 border-violet-500 text-violet-300"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-auto">
              {sidePanel === "results" && (
                <TestResults result={runResult} loading={running} />
              )}
              {sidePanel === "snapshots" && (
                <SnapshotPanel
                  snapshots={snapshots}
                  onTakeSnapshot={handleTakeSnapshot}
                  loading={snapshotLoading}
                />
              )}
              {sidePanel === "feedback" && (
                <FeedbackPanel
                  feedback={feedback}
                  feedbackId={feedbackId}
                  problemSlug={problem.slug}
                  loading={feedbackLoading}
                  onGetFeedback={handleGetFeedback}
                  onAddToHandbook={handleAddToHandbook}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
