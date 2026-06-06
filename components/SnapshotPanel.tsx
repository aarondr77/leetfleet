"use client";

import { useState } from "react";

export interface Snapshot {
  id: string;
  sequence: number;
  code: string;
  note: string | null;
  createdAt: string;
}

interface SnapshotPanelProps {
  snapshots: Snapshot[];
  onTakeSnapshot: (note: string) => Promise<void>;
  loading: boolean;
}

export default function SnapshotPanel({
  snapshots,
  onTakeSnapshot,
  loading,
}: SnapshotPanelProps) {
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-800 p-3">
        <h3 className="mb-2 text-sm font-semibold text-zinc-200">Snapshots</h3>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (e.g. trying hash map approach)"
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600"
          rows={2}
        />
        <button
          onClick={async () => {
            await onTakeSnapshot(note);
            setNote("");
          }}
          disabled={loading}
          className="mt-2 w-full rounded bg-violet-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-600 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Take Snapshot"}
        </button>
      </div>
      <div className="flex-1 overflow-auto p-3">
        {snapshots.length === 0 ? (
          <p className="text-xs text-zinc-500">
            No snapshots yet. Capture your thinking as you work.
          </p>
        ) : (
          <div className="space-y-2">
            {snapshots.map((s) => (
              <div
                key={s.id}
                className="rounded border border-zinc-800 bg-zinc-900/50 p-2"
              >
                <button
                  onClick={() =>
                    setExpanded(expanded === s.sequence ? null : s.sequence)
                  }
                  className="w-full text-left"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-violet-400">
                      #{s.sequence}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {new Date(s.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  {s.note && (
                    <p className="mt-1 text-xs text-zinc-400">{s.note}</p>
                  )}
                </button>
                {expanded === s.sequence && (
                  <pre className="mt-2 max-h-40 overflow-auto rounded bg-zinc-950 p-2 text-xs text-zinc-300">
                    {s.code}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
