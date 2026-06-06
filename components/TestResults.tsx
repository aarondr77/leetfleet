"use client";

import type { RunResult } from "@/lib/runner/python";

interface TestResultsProps {
  result: RunResult | null;
  loading: boolean;
}

export default function TestResults({ result, loading }: TestResultsProps) {
  if (loading) {
    return (
      <div className="p-4 text-sm text-zinc-400">Running tests...</div>
    );
  }

  if (!result) {
    return (
      <div className="p-4 text-sm text-zinc-500">
        Click Run to execute against test cases.
      </div>
    );
  }

  if (result.error && result.results.length === 0) {
    return (
      <div className="p-4">
        <p className="text-sm font-medium text-red-400">Execution Error</p>
        <pre className="mt-2 overflow-auto rounded bg-zinc-900 p-3 text-xs text-red-300">
          {result.error}
        </pre>
        {result.stderr && (
          <pre className="mt-2 overflow-auto rounded bg-zinc-900 p-3 text-xs text-zinc-400">
            {result.stderr}
          </pre>
        )}
      </div>
    );
  }

  const passed = result.results.filter((r) => r.passed).length;
  const total = result.results.length;

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium">
          {passed}/{total} passed
        </span>
        <span className="text-xs text-zinc-500">{result.runtimeMs}ms</span>
      </div>
      <div className="space-y-2">
        {result.results.map((r) => (
          <div
            key={r.index}
            className={`rounded border p-3 text-sm ${
              r.passed
                ? "border-green-800 bg-green-950/30"
                : "border-red-800 bg-red-950/30"
            }`}
          >
            <div className="flex items-center gap-2 font-medium">
              <span
                className={r.passed ? "text-green-400" : "text-red-400"}
              >
                {r.passed ? "PASS" : "FAIL"}
              </span>
              <span className="text-zinc-400">Test {r.index + 1}</span>
            </div>
            {!r.passed && (
              <div className="mt-2 space-y-1 text-xs text-zinc-400">
                <div>
                  Expected:{" "}
                  <code className="text-zinc-300">
                    {JSON.stringify(r.expected)}
                  </code>
                </div>
                <div>
                  Got:{" "}
                  <code className="text-zinc-300">
                    {r.actual !== null
                      ? JSON.stringify(r.actual)
                      : "null"}
                  </code>
                </div>
                {r.error && (
                  <div className="text-red-300">Error: {r.error}</div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
