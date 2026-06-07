# LeetFleet

A personal LeetCode-style practice platform with AI-powered tutoring. Capture code snapshots as you solve problems, then get feedback on your problem-solving process. Build a personalized handbook of frameworks to memorize.

## Features

- **LeetCode-style editor** — Monaco Python editor with test case execution
- **Code snapshots** — Capture your thinking at key moments during a solve
- **AI tutor** — Claude analyzes your approach across snapshots and gives process feedback
- **Personal handbook** — Save frameworks and patterns from feedback sessions
- **Markdown problems** — Define practice problems as markdown files with categories

## Setup

```bash
npm install
npm run setup-python   # creates .venv and installs requests
cp .env.example .env   # add your ANTHROPIC_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Requires Python 3 on your PATH. LeetFleet uses `.venv/bin/python` when present; otherwise it falls back to `python3`.

## Adding Problems

See [docs/CREATING_PROBLEMS.md](docs/CREATING_PROBLEMS.md). Validate with:

```bash
npm run validate-problems
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | For feedback | Anthropic API key |
| `ANTHROPIC_MODEL` | No | Model override (default: claude-sonnet-4-20250514) |
