export const CATEGORIES = [
  "arrays",
  "hash-tables",
  "two-pointers",
  "sliding-window",
  "stack",
  "binary-search",
  "recursion",
  "recursion-trees",
  "binary-search-trees",
  "trees",
  "graphs",
  "dynamic-programming",
  "greedy",
  "backtracking",
  "heap",
  "linked-lists",
  "math",
  "bit-manipulation",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  arrays: "Arrays",
  "hash-tables": "Hash Tables",
  "two-pointers": "Two Pointers",
  "sliding-window": "Sliding Window",
  stack: "Stack",
  "binary-search": "Binary Search",
  recursion: "Recursion",
  "recursion-trees": "Recursion Trees",
  "binary-search-trees": "Binary Search Trees",
  trees: "Trees",
  graphs: "Graphs",
  "dynamic-programming": "Dynamic Programming",
  greedy: "Greedy",
  backtracking: "Backtracking",
  heap: "Heap",
  "linked-lists": "Linked Lists",
  math: "Math",
  "bit-manipulation": "Bit Manipulation",
};

export function isValidCategory(cat: string): cat is Category {
  return (CATEGORIES as readonly string[]).includes(cat);
}
