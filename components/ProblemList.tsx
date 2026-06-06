"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CategoryFilter from "./CategoryFilter";
import { CATEGORIES, type Category } from "@/lib/problems/categories";
import type { Problem } from "@/lib/problems/parser";

interface ProblemListProps {
  problems: Problem[];
}

export default function ProblemList({ problems }: ProblemListProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<string>("all");

  const usedCategories = useMemo(() => {
    const set = new Set<Category>();
    for (const p of problems) {
      for (const c of p.categories) set.add(c);
    }
    return CATEGORIES.filter((c) => set.has(c));
  }, [problems]);

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      if (difficulty !== "all" && p.difficulty !== difficulty) return false;
      if (selectedCategories.length === 0) return true;
      return p.categories.some((c) => selectedCategories.includes(c));
    });
  }, [problems, difficulty, selectedCategories]);

  const difficultyColor = {
    easy: "text-green-400",
    medium: "text-yellow-400",
    hard: "text-red-400",
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          {["all", "easy", "medium", "hard"].map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`rounded px-3 py-1 text-xs font-medium capitalize ${
                difficulty === d
                  ? "bg-zinc-700 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <p className="mb-2 text-xs font-medium text-zinc-500">Categories</p>
        <CategoryFilter
          categories={usedCategories}
          selected={selectedCategories}
          onChange={setSelectedCategories}
        />
      </div>

      <div className="grid gap-3">
        {filtered.map((p) => (
          <Link
            key={p.slug}
            href={`/problems/${p.slug}`}
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
          >
            <div>
              <h2 className="font-medium text-zinc-100">{p.title}</h2>
              <div className="mt-1 flex gap-2">
                {p.categories.map((c) => (
                  <span key={c} className="text-xs text-zinc-500">
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <span
              className={`text-xs font-medium capitalize ${difficultyColor[p.difficulty]}`}
            >
              {p.difficulty}
            </span>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-zinc-500">No problems match your filters.</p>
        )}
      </div>
    </div>
  );
}
