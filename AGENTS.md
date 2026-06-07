# LeetFleet Agent Guide

LeetFleet is a local-first LeetCode-style practice app with AI tutoring via code snapshots.

## Project Structure

- `app/` — Next.js App Router pages and API routes
- `components/` — React UI components
- `lib/` — Core logic (DB, problem parser, Python runner, LLM)
- `problems/` — Markdown problem definitions (add new problems here)
- `docs/CREATING_PROBLEMS.md` — Full guide for authoring problems

## Common Tasks

### Add a new practice problem

1. Read [docs/CREATING_PROBLEMS.md](docs/CREATING_PROBLEMS.md)
2. Create `problems/<slug>.md` following the schema
3. Run `npm run validate-problems`
4. Do not edit parser/runner unless the problem format needs extension

### Run the app

```bash
npm run dev
```

Requires `ANTHROPIC_API_KEY` in `.env` for feedback features. Run `npm run setup-python` once to create `.venv` with `requests`; the test runner prefers `.venv/bin/python` when present.

## Conventions

- Python only for solutions
- Problems use YAML frontmatter + markdown body + code blocks
- Categories must come from `lib/problems/categories.ts`
- User data (sessions, snapshots, handbook) lives in `leetfleet.db` (SQLite)
- API keys never committed — use `.env` (see `.env.example`)

## API Routes

- `POST /api/run` — Execute code against test cases
- `POST /api/sessions` — Create solving session
- `GET /api/sessions?problemSlug=` — Get active session
- `POST /api/snapshots` — Save code snapshot
- `GET /api/snapshots?sessionId=` — List snapshots
- `POST /api/feedback` — Get LLM tutoring feedback
- `GET/POST /api/handbook` — Browse/add handbook entries
