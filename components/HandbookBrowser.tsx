"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CategoryFilter from "./CategoryFilter";
import { CATEGORIES, type Category } from "@/lib/problems/categories";

export interface HandbookEntry {
  id: string;
  title: string;
  content: string;
  categories: string[];
  sourceProblemSlug: string | null;
  sourceFeedbackId: string | null;
  createdAt: string;
}

interface HandbookBrowserProps {
  entries: HandbookEntry[];
}

export default function HandbookBrowser({ entries }: HandbookBrowserProps) {
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const usedCategories = useMemo(() => {
    const set = new Set<Category>();
    for (const e of entries) {
      for (const c of e.categories) {
        if ((CATEGORIES as readonly string[]).includes(c)) {
          set.add(c as Category);
        }
      }
    }
    return CATEGORIES.filter((c) => set.has(c));
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return entries.filter((e) => {
      if (selectedCategories.length > 0) {
        if (!e.categories.some((c) => selectedCategories.includes(c))) {
          return false;
        }
      }
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q)
      );
    });
  }, [entries, search, selectedCategories]);

  return (
    <div>
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search handbook..."
        className="mb-4 w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600"
      />

      {usedCategories.length > 0 && (
        <div className="mb-6">
          <p className="mb-2 text-xs font-medium text-zinc-500">Categories</p>
          <CategoryFilter
            categories={usedCategories}
            selected={selectedCategories}
            onChange={setSelectedCategories}
          />
        </div>
      )}

      <div className="space-y-4">
        {filtered.map((e) => (
          <article
            key={e.id}
            className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4"
          >
            <h2 className="text-lg font-semibold text-zinc-100">{e.title}</h2>
            <div className="mt-1 flex flex-wrap gap-2">
              {e.categories.map((c) => (
                <span
                  key={c}
                  className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400"
                >
                  {c}
                </span>
              ))}
              {e.sourceProblemSlug && (
                <Link
                  href={`/problems/${e.sourceProblemSlug}`}
                  className="text-xs text-violet-400 hover:underline"
                >
                  from {e.sourceProblemSlug}
                </Link>
              )}
            </div>
            <div className="prose prose-invert prose-sm mt-3 max-w-none whitespace-pre-wrap text-zinc-400">
              {e.content}
            </div>
            <p className="mt-2 text-xs text-zinc-600">
              Added {new Date(e.createdAt).toLocaleDateString()}
            </p>
          </article>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-zinc-500">
            No handbook entries yet. Solve problems, get feedback, and add
            frameworks to build your personal guide.
          </p>
        )}
      </div>
    </div>
  );
}
