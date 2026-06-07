---
name: LeetFleet Tutor Platform
overview: Build a local-first Next.js app with a Monaco Python editor, markdown-defined problems, snapshot capture during solving sessions, Anthropic-powered process feedback, and a personal handbook—all backed by SQLite and problems stored as markdown in the repo.
todos:
  - id: scaffold
    content: Scaffold Next.js 15 app with Tailwind, Drizzle/SQLite, .env.example, .gitignore (.env), and base layout
    status: completed
  - id: problems
    content: Build markdown problem parser, category taxonomy, 3 seed problems, and filtered problem list page
    status: completed
  - id: editor-runner
    content: Implement Monaco editor, Python subprocess runner with test harness, and test results UI
    status: completed
  - id: snapshots
    content: Add session/snapshot DB tables, API routes, SnapshotPanel with timeline and notes
    status: completed
  - id: llm-feedback
    content: Wire Anthropic client, structured feedback prompt, FeedbackPanel UI
    status: completed
  - id: handbook
    content: Build handbook storage from LLM frameworks, browse/search page with category filters
    status: completed
  - id: agent-docs
    content: Write docs/CREATING_PROBLEMS.md, AGENTS.md, and validate-problems script
    status: completed
isProject: false
---

# LeetFleet: Personal LeetCode Tutor

## Architecture

```mermaid
flowchart TB
    subgraph repo [Repo - version controlled]
        ProblemsMD["problems/*.md"]
        AgentGuide["docs/CREATING_PROBLEMS.md"]
    end

    subgraph app [Next.js App - local]
        ProblemList[Problem List + Category Filters]
        Editor[Monaco Python Editor]
        Runner[Python Test Runner]
        Snapshots[Snapshot Panel]
        Feedback[LLM Feedback]
        Handbook[Handbook Browser]
    end

    subgraph storage [Local Storage]
        SQLite["leetfleet.db (SQLite)"]
    end

    subgraph external [External]
        Anthropic[Anthropic API]
    end

    ProblemsMD --> ProblemList
    ProblemList --> Editor
    Editor --> Runner
    Editor --> Snapshots
    Snapshots --> SQLite
    Snapshots --> Feedback
    ProblemsMD --> Feedback
    Feedback --> Anthropic
    Feedback --> SQLite
    SQLite --> Handbook
```

**Stack (chosen for your constraints):**
- [Next.js 15](https://nextjs.org/) App Router — full-stack local dev (`npm run dev`)
- [Monaco Editor](https://github.com/suren-atoyan/monaco-react) — LeetCode-style code editing
- [Drizzle ORM](https://orm.drizzle.team/) + SQLite (`better-sqlite3`) — sessions, snapshots, feedback, handbook
- Markdown + YAML frontmatter in [`problems/`](problems/) — problem definitions live in git
- [`@anthropic-ai/sdk`](https://www.npmjs.com/package/@anthropic-ai/sdk) — reads `ANTHROPIC_API_KEY` from `.env`

---

## 1. Problem System (Markdown + Categories)

### File format

Each problem is a single file: `problems/<slug>.md`

```yaml
---
slug: valid-bst
title: Validate Binary Search Tree
difficulty: medium
categories:
  - binary-search-trees
  - recursion
function: isValidBST          # Python method name on Solution class
class: Solution               # defaults to Solution
timeout_ms: 5000
---

# Validate Binary Search Tree

Problem statement in markdown (examples, constraints, hints)...

## Starter Code

\`\`\`python
class Solution:
    def isValidBST(self, root):
        pass
\`\`\`

## Test Cases

\`\`\`json
[
  {"input": {"root": [2,1,3]}, "expected": true},
  {"input": {"root": [5,1,4,null,null,3,6]}, "expected": false}
]
\`\`\`
```

**Parser** ([`lib/problems/parser.ts`](lib/problems/parser.ts)):
- Read all `problems/*.md` at startup (cached in dev, re-read on save)
- Extract frontmatter, body (rendered as HTML via `remark`), starter code block, test cases JSON
- Validate required fields; surface parse errors in dev UI

**Category taxonomy** ([`lib/problems/categories.ts`](lib/problems/categories.ts)):

Predefined list used for filters and agent guidance:
`arrays`, `hash-tables`, `two-pointers`, `sliding-window`, `stack`, `binary-search`, `recursion`, `recursion-trees`, `binary-search-trees`, `trees`, `graphs`, `dynamic-programming`, `greedy`, `backtracking`, `heap`, `linked-lists`, `math`, `bit-manipulation`

Problems declare 1–3 categories in frontmatter. The problem list page ([`app/page.tsx`](app/page.tsx)) filters by category + difficulty.

**Seed problems** (3 to validate end-to-end):
- `two-sum.md` (arrays, hash-tables)
- `climbing-stairs.md` (dynamic-programming)
- `valid-bst.md` (binary-search-trees, recursion)

---

## 2. LeetCode-Style Editor + Python Runner

### Editor page: [`app/problems/[slug]/page.tsx`](app/problems/[slug]/page.tsx)

Split layout:
- **Left**: rendered problem description (markdown)
- **Right**: Monaco editor (Python), toolbar (Run, Snapshot, Get Feedback), test results panel

### Python execution: [`lib/runner/python.ts`](lib/runner/python.ts)

Local subprocess approach (fits Python-only + local-only):

1. Build a temp script combining:
   - Tree/List node helpers (for common LeetCode structures)
   - User's `Solution` class
   - Test harness that deserializes JSON inputs, calls `Solution.<function>()`, compares output
2. Run `python3 <tempfile>` with `timeout_ms` from problem frontmatter
3. Return per-test-case: `passed`, `expected`, `actual`, `stdout`, `stderr`, `runtime_ms`

**Input deserialization helpers** ([`lib/runner/helpers.py`](lib/runner/helpers.py) injected into harness):
- `list` → array
- Nested lists for trees (LeetCode level-order format) → `TreeNode`
- Standard JSON types for primitives

API route: [`app/api/run/route.ts`](app/api/run/route.ts) — accepts `{ slug, code }`, returns test results.

Security (local-only, still prudent):
- Temp files in OS temp dir, deleted after run
- Hard timeout (default 5s)
- No network imports in harness
- Max output size cap

---

## 3. Snapshot System

Snapshots capture your **mental process over time**, not just final code.

### Data model ([`lib/db/schema.ts`](lib/db/schema.ts))

| Table | Key fields |
|-------|-----------|
| `sessions` | `id`, `problem_slug`, `started_at`, `status` (active/completed) |
| `snapshots` | `id`, `session_id`, `sequence`, `code`, `note`, `created_at` |
| `feedback_runs` | `id`, `session_id`, `problem_slug`, `model`, `prompt`, `response`, `created_at` |
| `handbook_entries` | `id`, `title`, `content`, `categories` (JSON), `source_problem_slug`, `source_feedback_id`, `created_at` |

### UX ([`components/SnapshotPanel.tsx`](components/SnapshotPanel.tsx))

- Auto-create a `session` when you open a problem
- **"Take Snapshot"** button — saves current editor code + optional note (e.g. "trying DFS with min/max bounds")
- Timeline list showing snapshots in order (sequence number, timestamp, note preview, code diff vs previous)
- **"Get Feedback"** — sends all snapshots from current session to LLM

Snapshots persist in SQLite so you can close the browser and resume.

---

## 4. LLM Tutor (Anthropic)

### Client: [`lib/llm/anthropic.ts`](lib/llm/anthropic.ts)

- Read `process.env.ANTHROPIC_API_KEY` (document in [`.env.example`](.env.example))
- Model: `claude-sonnet-4-20250514` (configurable via `ANTHROPIC_MODEL` env var)
- API route: [`app/api/feedback/route.ts`](app/api/feedback/route.ts)

### Prompt design: [`lib/llm/prompts.ts`](lib/llm/prompts.ts)

Structured prompt including:
1. Full problem statement
2. Chronological snapshots with notes ("Snapshot 1 at T+3min: …", "Snapshot 2 at T+12min: …")
3. Final code state
4. Test run results (if any)

Ask Claude to return **structured JSON**:

```json
{
  "approach_analysis": "...",
  "evolution_narrative": "...",
  "repetitive_mistakes": ["..."],
  "frameworks_to_memorize": [
    {"title": "...", "pattern": "...", "when_to_use": "...", "steps": ["..."]}
  ],
  "specific_improvements": ["..."],
  "overall_grade": "developing|solid|strong"
}
```

### Feedback UI ([`components/FeedbackPanel.tsx`](components/FeedbackPanel.tsx))

- Loading state while Claude processes
- Rendered sections: approach narrative, mistakes, frameworks, improvements
- **"Add to Handbook"** button per framework (or "Add all frameworks" bulk action)

---

## 5. Personal Handbook

Page: [`app/handbook/page.tsx`](app/handbook/page.tsx)

- Browse entries extracted from LLM feedback (`frameworks_to_memorize` + manual additions later)
- Filter by category tag
- Full-text search over title + content
- Each entry shows: pattern name, when to use, steps, linked source problem
- Optional: export to `handbook/export.md` for offline review

Entries are **your** distilled patterns — not generic LeetCode tips. They accumulate over sessions and surface recurring mistakes Claude has flagged before.

---

## 6. Agent Guide for Creating Problems

[`docs/CREATING_PROBLEMS.md`](docs/CREATING_PROBLEMS.md) — step-by-step guide for agents (and you):

1. Pick a `slug` (kebab-case, unique)
2. Fill required frontmatter fields
3. Write clear problem statement with examples + constraints
4. Provide starter code with correct `Solution` class + method signature
5. Write test cases as JSON (input keys must match method kwargs; use LeetCode tree/list formats)
6. Assign 1–3 categories from the taxonomy
7. Run validation: `npm run validate-problems`

[`AGENTS.md`](AGENTS.md) at repo root — short pointer to the guide + project conventions.

**Validation script** ([`scripts/validate-problems.ts`](scripts/validate-problems.ts)):
- Every `.md` file parses cleanly
- Required frontmatter present
- Categories are from allowed taxonomy
- Starter code block exists
- Test cases JSON is valid and non-empty
- `function` name appears in starter code

---

## 7. Project Layout

```
leetfleet/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                      # Problem list + filters
│   ├── problems/[slug]/page.tsx      # Editor workspace
│   ├── handbook/page.tsx
│   └── api/
│       ├── run/route.ts
│       ├── feedback/route.ts
│       ├── snapshots/route.ts
│       └── sessions/route.ts
├── components/
│   ├── CodeEditor.tsx
│   ├── ProblemDescription.tsx
│   ├── TestResults.tsx
│   ├── SnapshotPanel.tsx
│   ├── FeedbackPanel.tsx
│   └── CategoryFilter.tsx
├── lib/
│   ├── db/schema.ts, index.ts
│   ├── problems/parser.ts, categories.ts
│   ├── runner/python.ts, helpers.py
│   └── llm/anthropic.ts, prompts.ts
├── problems/                         # Markdown problems (git-tracked)
├── docs/CREATING_PROBLEMS.md
├── scripts/validate-problems.ts
├── drizzle/                          # Migrations
├── .env.example
├── AGENTS.md
└── package.json
```

---

## 8. Environment Setup

**Status:** `ANTHROPIC_API_KEY` is configured in [`.env`](.env) (done).

`.env` (not committed — add to `.gitignore` during scaffold):

```
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-20250514   # optional
```

Next.js loads `.env` automatically. We'll also add a [`.env.example`](.env.example) (no real key) so the required vars are documented without committing secrets.

Requires `python3` on PATH (macOS default).

---

## 9. Implementation Order

Build in vertical slices so each phase is usable:

1. **Scaffold** — Next.js, Drizzle/SQLite, Tailwind, basic layout
2. **Problems** — parser, 3 seed problems, list page with category filters
3. **Editor + Runner** — Monaco, run tests, show pass/fail
4. **Snapshots** — session tracking, take/list snapshots, timeline
5. **LLM Feedback** — Anthropic integration, structured response, feedback UI
6. **Handbook** — persist frameworks, browse/search page
7. **Agent docs** — `CREATING_PROBLEMS.md`, `AGENTS.md`, validation script

---

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Python execution | Local `subprocess` | Simple, no Docker; matches local-only |
| Problems storage | Markdown in repo | Easy to author, version-control, agent-friendly |
| User data storage | SQLite file | Sessions/snapshots/handbook without external DB |
| Snapshots | Manual + session-scoped | You control what counts as a "thinking moment" |
| LLM output | Structured JSON → handbook entries | Makes feedback actionable and searchable |
| Categories | Frontmatter tags + predefined taxonomy | Consistent filtering and agent guidance |
