# Manual Verification Checklist

Automated tests passed during implementation (build, validate-problems, API routes, browser smoke test). Please verify these items yourself:

## Setup

- [ ] `.env` contains a valid `ANTHROPIC_API_KEY`
- [ ] `python3 --version` works in your terminal
- [ ] `npm run setup-python` completes and `.venv/bin/python -c "import requests"` works
- [ ] `npm run dev` starts without errors at http://localhost:3000

## Problem List

- [ ] Home page shows all 3 seed problems (Two Sum, Climbing Stairs, Validate BST)
- [ ] Difficulty filters (easy/medium/hard) work correctly
- [ ] Category filters (Arrays, DP, BST, etc.) narrow the list as expected

## Editor & Test Runner

- [ ] Open **Two Sum** — Monaco editor loads with Python starter code
- [ ] Problem description does **not** show raw Starter Code / Test Cases sections
- [ ] Implement a solution and click **Run** — all 3 tests pass
- [ ] Open **Validate BST** — tree-based test cases pass with a correct recursive solution
- [ ] Intentionally broken code shows FAIL with expected vs actual in Results panel

## Snapshots

- [ ] Click **Snapshots** tab, add a note, click **Take Snapshot**
- [ ] Snapshot appears in timeline with sequence number and timestamp
- [ ] Expand a snapshot to preview its code
- [ ] Close browser, reopen same problem — snapshots persist (same session resumes)

## AI Feedback

- [ ] Take at least one snapshot, write some code, click **Get Feedback**
- [ ] Feedback panel shows grade, approach analysis, evolution narrative
- [ ] Frameworks section renders with **+ Handbook** buttons
- [ ] Feedback completes in under ~30 seconds (depends on API latency)

## Handbook

- [ ] Click **+ Handbook** on a framework from feedback
- [ ] Navigate to **Handbook** page — entry appears with title, steps, source problem link
- [ ] Search box filters entries by keyword
- [ ] Category filter on handbook page works

## Adding Problems

- [ ] Read `docs/CREATING_PROBLEMS.md`
- [ ] Run `npm run validate-problems` — all problems pass
- [ ] (Optional) Add a new problem markdown file and confirm it appears on the home page after refresh
