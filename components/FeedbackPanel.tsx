"use client";

import type { FeedbackResponse } from "@/lib/llm/prompts";

interface FeedbackPanelProps {
  feedback: FeedbackResponse | null;
  feedbackId: string | null;
  problemSlug: string;
  loading: boolean;
  onGetFeedback: () => Promise<void>;
  onAddToHandbook: (
    framework: FeedbackResponse["frameworks_to_memorize"][0]
  ) => Promise<void>;
}

export default function FeedbackPanel({
  feedback,
  feedbackId,
  problemSlug,
  loading,
  onGetFeedback,
  onAddToHandbook,
}: FeedbackPanelProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-800 p-3">
        <h3 className="mb-2 text-sm font-semibold text-zinc-200">
          AI Tutor Feedback
        </h3>
        <button
          onClick={onGetFeedback}
          disabled={loading}
          className="w-full rounded bg-amber-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-600 disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Get Feedback"}
        </button>
      </div>
      <div className="flex-1 overflow-auto p-3">
        {!feedback ? (
          <p className="text-xs text-zinc-500">
            Send your snapshots and code to Claude for process feedback.
          </p>
        ) : (
          <div className="space-y-4 text-xs">
            <section>
              <h4 className="font-semibold text-zinc-300">Grade</h4>
              <span
                className={`inline-block rounded px-2 py-0.5 capitalize ${
                  feedback.overall_grade === "strong"
                    ? "bg-green-900 text-green-300"
                    : feedback.overall_grade === "solid"
                      ? "bg-blue-900 text-blue-300"
                      : "bg-yellow-900 text-yellow-300"
                }`}
              >
                {feedback.overall_grade}
              </span>
            </section>

            <section>
              <h4 className="font-semibold text-zinc-300">Approach</h4>
              <p className="mt-1 text-zinc-400">{feedback.approach_analysis}</p>
            </section>

            <section>
              <h4 className="font-semibold text-zinc-300">Evolution</h4>
              <p className="mt-1 text-zinc-400">
                {feedback.evolution_narrative}
              </p>
            </section>

            {feedback.repetitive_mistakes.length > 0 && (
              <section>
                <h4 className="font-semibold text-red-300">
                  Repetitive Mistakes
                </h4>
                <ul className="mt-1 list-inside list-disc text-zinc-400">
                  {feedback.repetitive_mistakes.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </section>
            )}

            {feedback.frameworks_to_memorize.length > 0 && (
              <section>
                <h4 className="font-semibold text-violet-300">Frameworks</h4>
                <div className="mt-2 space-y-3">
                  {feedback.frameworks_to_memorize.map((fw, i) => (
                    <div
                      key={i}
                      className="rounded border border-zinc-800 p-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-zinc-200">{fw.title}</p>
                        <button
                          onClick={() => onAddToHandbook(fw)}
                          className="shrink-0 rounded bg-zinc-700 px-2 py-0.5 text-xs hover:bg-zinc-600"
                        >
                          + Handbook
                        </button>
                      </div>
                      <p className="mt-1 text-zinc-500">{fw.pattern}</p>
                      <p className="mt-1 text-zinc-400">
                        <span className="text-zinc-500">When: </span>
                        {fw.when_to_use}
                      </p>
                      <ol className="mt-1 list-inside list-decimal text-zinc-400">
                        {fw.steps.map((step, j) => (
                          <li key={j}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {feedback.specific_improvements.length > 0 && (
              <section>
                <h4 className="font-semibold text-zinc-300">Improvements</h4>
                <ul className="mt-1 list-inside list-disc text-zinc-400">
                  {feedback.specific_improvements.map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </section>
            )}

            {feedbackId && (
              <p className="text-zinc-600">
                Saved as feedback #{feedbackId.slice(0, 8)} for {problemSlug}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
