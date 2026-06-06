import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import remarkGfm from "remark-gfm";
import { isValidCategory, type Category } from "./categories";

export type Difficulty = "easy" | "medium" | "hard";

export interface TestCase {
  input: Record<string, unknown>;
  expected: unknown;
}

export interface Problem {
  slug: string;
  title: string;
  difficulty: Difficulty;
  categories: Category[];
  function: string;
  class: string;
  timeoutMs: number;
  body: string;
  bodyHtml: string;
  starterCode: string;
  testCases: TestCase[];
}

const PROBLEMS_DIR = path.join(process.cwd(), "problems");

function extractCodeBlock(content: string, language: string): string | null {
  const regex = new RegExp(
    `\`\`\`${language}\\s*\\n([\\s\\S]*?)\\n\`\`\``,
    "i"
  );
  const match = content.match(regex);
  return match ? match[1].trim() : null;
}

function extractJsonBlock(content: string): string | null {
  const match = content.match(/```json\s*\n([\s\S]*?)\n```/i);
  return match ? match[1].trim() : null;
}

async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark().use(remarkGfm).use(html).process(markdown);
  return result.toString();
}

function parseProblemFile(filePath: string): Problem {
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  const slug = data.slug as string;
  const title = data.title as string;
  const difficulty = data.difficulty as Difficulty;
  const categories = (data.categories as string[]) ?? [];
  const fn = data.function as string;
  const cls = (data.class as string) ?? "Solution";
  const timeoutMs = (data.timeout_ms as number) ?? 5000;

  if (!slug || !title || !difficulty || !fn) {
    throw new Error(`Missing required frontmatter in ${filePath}`);
  }

  const validCategories = categories.filter(isValidCategory);
  const starterCode = extractCodeBlock(content, "python");
  if (!starterCode) {
    throw new Error(`Missing python starter code in ${filePath}`);
  }

  const testCasesJson = extractJsonBlock(content);
  if (!testCasesJson) {
    throw new Error(`Missing test cases JSON in ${filePath}`);
  }

  const testCases = JSON.parse(testCasesJson) as TestCase[];
  if (!Array.isArray(testCases) || testCases.length === 0) {
    throw new Error(`Invalid test cases in ${filePath}`);
  }

  const body = content
    .replace(/## Starter Code[\s\S]*?```python[\s\S]*?```/i, "")
    .replace(/## Test Cases[\s\S]*?```json[\s\S]*?```/i, "")
    .replace(/```python[\s\S]*?```/i, "")
    .replace(/```json[\s\S]*?```/i, "")
    .trim();

  return {
    slug,
    title,
    difficulty,
    categories: validCategories,
    function: fn,
    class: cls,
    timeoutMs,
    body,
    bodyHtml: "",
    starterCode,
    testCases,
  };
}

let cache: Problem[] | null = null;

export async function getAllProblems(): Promise<Problem[]> {
  if (cache) return cache;

  if (!fs.existsSync(PROBLEMS_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(PROBLEMS_DIR)
    .filter((f) => f.endsWith(".md"));

  const problems: Problem[] = [];
  for (const file of files) {
    const problem = parseProblemFile(path.join(PROBLEMS_DIR, file));
    problem.bodyHtml = await markdownToHtml(problem.body);
    problems.push(problem);
  }

  problems.sort((a, b) => a.title.localeCompare(b.title));
  cache = problems;
  return problems;
}

export function clearProblemCache() {
  cache = null;
}

export async function getProblemBySlug(
  slug: string
): Promise<Problem | undefined> {
  const problems = await getAllProblems();
  return problems.find((p) => p.slug === slug);
}

export function parseProblemFileSync(filePath: string): Omit<Problem, "bodyHtml"> {
  const problem = parseProblemFile(filePath);
  const { bodyHtml: _, ...rest } = problem;
  return rest;
}
