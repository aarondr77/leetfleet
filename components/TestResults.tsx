"use client";

import type { RunResult } from "@/lib/runner/python";

export interface TestCaseLabel {
  label: string;
  source: "builtin" | "custom";
  input: Record<string, unknown>;
  expected: unknown;
}

interface TestResultsProps {
  result: RunResult | null;
  loading: boolean;
  testCaseLabels?: TestCaseLabel[];
}

function OutputBlock({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "error";
}) {
  return (
    <div>
      <p
        className={`mb-1 text-xs font-medium ${
          tone === "error" ? "text-red-400" : "text-zinc-500"
        }`}
      >
        {label}
      </p>
      <pre
        className={`overflow-auto rounded p-2 text-xs whitespace-pre-wrap ${
          tone === "error"
            ? "bg-red-950/40 text-red-200"
            : "bg-zinc-950 text-zinc-300"
        }`}
      >
        {value}
      </pre>
    </div>
  );
}

export default function TestResults({
  result,
  loading,
  testCaseLabels = [],
}: TestResultsProps) {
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
    const stderr = result.stderr?.trim() ?? "";
    const showStderrSeparately =
      stderr.length > 0 && stderr !== result.error.trim();

    return (
      <div className="p-4">
        <p className="text-sm font-medium text-red-400">Execution Error</p>
        <pre className="mt-2 overflow-auto rounded bg-zinc-900 p-3 text-xs text-red-300 whitespace-pre-wrap">
          {result.error}
        </pre>
        {result.stdout?.trim() && (
          <div className="mt-3">
            <OutputBlock label="Program output" value={result.stdout.trim()} />
          </div>
        )}
        {showStderrSeparately && (
          <div className="mt-3">
            <OutputBlock label="Stderr" value={stderr} tone="error" />
          </div>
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
        {result.results.map((r) => {
          const meta = testCaseLabels[r.index];
          const hasStdout = Boolean(r.stdout?.trim());
          const hasStderr = Boolean(r.stderr?.trim());

          return (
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
                <span className="text-zinc-400">
                  {meta?.label ?? `Test ${r.index + 1}`}
                </span>
                {meta?.source === "custom" && (
                  <span className="rounded bg-violet-950 px-1.5 py-0.5 text-xs text-violet-300">
                    custom
                  </span>
                )}
              </div>

              {meta && (
                <div className="mt-2 text-xs text-zinc-500">
                  Input:{" "}
                  <code className="text-zinc-400">
                    {JSON.stringify(meta.input)}
                  </code>
                </div>
              )}

              <div className="mt-2 space-y-2 text-xs">
                <div className="text-zinc-400">
                  Return value:{" "}
                  <code className="text-zinc-200">
                    {r.actual !== null
                      ? JSON.stringify(r.actual)
                      : "null"}
                  </code>
                </div>

                {!r.passed && (
                  <div className="text-zinc-400">
                    Expected:{" "}
                    <code className="text-zinc-200">
                      {JSON.stringify(r.expected)}
                    </code>
                  </div>
                )}

                {r.error && (
                  <div>
                    <p className="mb-1 text-xs font-medium text-red-400">
                      Traceback
                    </p>
                    <pre className="overflow-auto rounded bg-red-950/40 p-2 text-xs text-red-200 whitespace-pre-wrap">
                      {r.error.trim()}
                    </pre>
                  </div>
                )}

                {hasStdout && (
                  <OutputBlock label="Printed output" value={r.stdout.trim()} />
                )}

                {hasStderr && (
                  <OutputBlock
                    label="Stderr"
                    value={r.stderr.trim()}
                    tone="error"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {(result.stdout || result.stderr) && (
        <div className="mt-4 space-y-2 border-t border-zinc-800 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Global output
          </p>
          {result.stdout && (
            <OutputBlock label="Program output" value={result.stdout} />
          )}
          {result.stderr && (
            <OutputBlock label="Stderr" value={result.stderr} tone="error" />
          )}
        </div>
      )}
    </div>
  );
}
