import fs from "fs";
import path from "path";
import { CATEGORIES } from "../lib/problems/categories";
import { parseProblemFileSync } from "../lib/problems/parser";

const PROBLEMS_DIR = path.join(process.cwd(), "problems");

function validate() {
  if (!fs.existsSync(PROBLEMS_DIR)) {
    console.error("problems/ directory not found");
    process.exit(1);
  }

  const files = fs.readdirSync(PROBLEMS_DIR).filter((f) => f.endsWith(".md"));
  if (files.length === 0) {
    console.error("No problem files found");
    process.exit(1);
  }

  const slugs = new Set<string>();
  let errors = 0;

  for (const file of files) {
    const filePath = path.join(PROBLEMS_DIR, file);
    try {
      const problem = parseProblemFileSync(filePath);

      if (slugs.has(problem.slug)) {
        console.error(`[${file}] Duplicate slug: ${problem.slug}`);
        errors++;
      }
      slugs.add(problem.slug);

      if (!["easy", "medium", "hard"].includes(problem.difficulty)) {
        console.error(`[${file}] Invalid difficulty: ${problem.difficulty}`);
        errors++;
      }

      if (problem.categories.length === 0) {
        console.error(`[${file}] No valid categories assigned`);
        errors++;
      }

      for (const cat of problem.categories) {
        if (!(CATEGORIES as readonly string[]).includes(cat)) {
          console.error(`[${file}] Invalid category: ${cat}`);
          errors++;
        }
      }

      if (!problem.starterCode.includes(problem.function)) {
        console.error(
          `[${file}] Function "${problem.function}" not found in starter code`
        );
        errors++;
      }

      if (!problem.starterCode.includes(problem.class)) {
        console.error(
          `[${file}] Class "${problem.class}" not found in starter code`
        );
        errors++;
      }

      console.log(`✓ ${problem.slug}`);
    } catch (err) {
      console.error(
        `[${file}] ${err instanceof Error ? err.message : "Parse error"}`
      );
      errors++;
    }
  }

  if (errors > 0) {
    console.error(`\n${errors} error(s) found`);
    process.exit(1);
  }

  console.log(`\nAll ${files.length} problems valid`);
}

validate();
