"use client";

import { useState } from "react";
import type { TestCase } from "@/lib/problems/parser";

export interface CustomTestCase extends TestCase {
  id: string;
}

interface TestCasesPanelProps {
  builtIn: TestCase[];
  custom: CustomTestCase[];
  onCustomChange: (cases: CustomTestCase[]) => void;
}

function formatJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function emptyShape(value: unknown): unknown {
  if (Array.isArray(value)) return [];
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        k,
        emptyShape(v),
      ])
    );
  }
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  if (typeof value === "string") return "";
  return null;
}

function templateFromExample(example: TestCase): string {
  const template: TestCase = {
    input: emptyShape(example.input) as Record<string, unknown>,
    expected: emptyShape(example.expected),
  };
  return formatJson(template);
}

export default function TestCasesPanel({
  builtIn,
  custom,
  onCustomChange,
}: TestCasesPanelProps) {
  const [expandedBuiltIn, setExpandedBuiltIn] = useState<number | null>(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  const startEdit = (tc: CustomTestCase) => {
    setEditingId(tc.id);
    setDraft(formatJson({ input: tc.input, expected: tc.expected }));
    setParseError(null);
  };

  const startAdd = () => {
    const id = crypto.randomUUID();
    const template = builtIn.length > 0 ? templateFromExample(builtIn[0]) : formatJson({ input: {}, expected: null });
    const newCase: CustomTestCase = {
      id,
      input: {},
      expected: null,
    };
    onCustomChange([...custom, newCase]);
    setEditingId(id);
    setDraft(template);
    setParseError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    try {
      const parsed = JSON.parse(draft) as TestCase;
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !parsed.input ||
        typeof parsed.input !== "object" ||
        !("expected" in parsed)
      ) {
        setParseError('JSON must have "input" (object) and "expected" fields.');
        return;
      }
      onCustomChange(
        custom.map((tc) =>
          tc.id === editingId
            ? { id: tc.id, input: parsed.input, expected: parsed.expected }
            : tc
        )
      );
      setEditingId(null);
      setDraft("");
      setParseError(null);
    } catch {
      setParseError("Invalid JSON.");
    }
  };

  const cancelEdit = () => {
    if (editingId) {
      const current = custom.find((tc) => tc.id === editingId);
      if (current && Object.keys(current.input).length === 0 && current.expected === null) {
        onCustomChange(custom.filter((tc) => tc.id !== editingId));
      }
    }
    setEditingId(null);
    setDraft("");
    setParseError(null);
  };

  const removeCustom = (id: string) => {
    onCustomChange(custom.filter((tc) => tc.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setDraft("");
      setParseError(null);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-auto p-3">
        <section className="mb-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Built-in ({builtIn.length})
          </h3>
          <div className="space-y-2">
            {builtIn.map((tc, i) => (
              <div
                key={i}
                className="rounded border border-zinc-800 bg-zinc-900/50"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedBuiltIn(expandedBuiltIn === i ? null : i)
                  }
                  className="flex w-full items-center justify-between px-3 py-2 text-left"
                >
                  <span className="text-xs font-medium text-zinc-300">
                    Test {i + 1}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {expandedBuiltIn === i ? "Hide" : "Show"}
                  </span>
                </button>
                {expandedBuiltIn === i && (
                  <div className="space-y-2 border-t border-zinc-800 px-3 py-2">
                    <div>
                      <p className="mb-1 text-xs text-zinc-500">Input</p>
                      <pre className="overflow-auto rounded bg-zinc-950 p-2 text-xs text-zinc-300">
                        {formatJson(tc.input)}
                      </pre>
                    </div>
                    <div>
                      <p className="mb-1 text-xs text-zinc-500">Expected</p>
                      <pre className="overflow-auto rounded bg-zinc-950 p-2 text-xs text-zinc-300">
                        {formatJson(tc.expected)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Custom ({custom.length})
            </h3>
            <button
              type="button"
              onClick={startAdd}
              className="rounded bg-violet-700 px-2 py-1 text-xs font-medium text-white hover:bg-violet-600"
            >
              Add test
            </button>
          </div>
          {custom.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Add your own cases to run alongside the built-in tests.
            </p>
          ) : (
            <div className="space-y-2">
              {custom.map((tc, i) => (
                <div
                  key={tc.id}
                  className="rounded border border-violet-900/50 bg-violet-950/20"
                >
                  {editingId === tc.id ? (
                    <div className="p-3">
                      <p className="mb-2 text-xs font-medium text-violet-300">
                        Custom test {builtIn.length + i + 1}
                      </p>
                      <textarea
                        value={draft}
                        onChange={(e) => {
                          setDraft(e.target.value);
                          setParseError(null);
                        }}
                        className="h-32 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 font-mono text-xs text-zinc-200"
                        spellCheck={false}
                      />
                      {parseError && (
                        <p className="mt-1 text-xs text-red-400">{parseError}</p>
                      )}
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={saveEdit}
                          className="rounded bg-violet-700 px-3 py-1 text-xs font-medium text-white hover:bg-violet-600"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="rounded bg-zinc-800 px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2 px-3 py-2">
                      <button
                        type="button"
                        onClick={() => startEdit(tc)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="text-xs font-medium text-violet-300">
                          Custom test {builtIn.length + i + 1}
                        </p>
                        <p className="mt-1 truncate font-mono text-xs text-zinc-400">
                          {JSON.stringify(tc.input)} →{" "}
                          {JSON.stringify(tc.expected)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCustom(tc.id)}
                        className="shrink-0 text-xs text-zinc-500 hover:text-red-400"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
