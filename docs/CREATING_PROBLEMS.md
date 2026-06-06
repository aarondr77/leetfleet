# Creating Practice Problems

This guide explains how to add new LeetCode-style practice problems to LeetFleet. It is written for both humans and AI agents.

## Quick Checklist

1. Create `problems/<slug>.md` with kebab-case slug
2. Fill required YAML frontmatter
3. Write problem statement with examples and constraints
4. Add Python starter code in a ` ```python ` block
5. Add test cases in a ` ```json ` block
6. Assign 1–3 categories from the taxonomy
7. Run `npm run validate-problems`

## File Location

```
problems/<slug>.md
```

Example: `problems/two-sum.md`

## Frontmatter Schema

```yaml
---
slug: two-sum              # required, kebab-case, unique
title: Two Sum             # required, display name
difficulty: easy           # required: easy | medium | hard
categories:                # required, 1-3 items from taxonomy
  - arrays
  - hash-tables
function: twoSum           # required, Python method name on Solution class
class: Solution            # optional, defaults to Solution
timeout_ms: 5000           # optional, defaults to 5000
---
```

## Category Taxonomy

Use only these values in `categories`:

- `arrays`
- `hash-tables`
- `two-pointers`
- `sliding-window`
- `stack`
- `binary-search`
- `recursion`
- `recursion-trees`
- `binary-search-trees`
- `trees`
- `graphs`
- `dynamic-programming`
- `greedy`
- `backtracking`
- `heap`
- `linked-lists`
- `math`
- `bit-manipulation`

## Problem Body

Write standard markdown after the frontmatter:

- Problem description
- Examples with input/output
- Constraints

Do **not** put starter code or test cases in the body prose — use dedicated code blocks (see below).

## Starter Code Block

Include exactly one `python` fenced block with the `Solution` class:

```markdown
## Starter Code

\`\`\`python
class Solution:
    def twoSum(self, nums, target):
        pass
\`\`\`
```

Rules:
- Method name must match `function` in frontmatter
- Class name must match `class` in frontmatter (default `Solution`)
- Use `self` as first parameter for instance methods

## Test Cases Block

Include exactly one `json` fenced block:

```markdown
## Test Cases

\`\`\`json
[
  {"input": {"nums": [2, 7, 11, 15], "target": 9}, "expected": [0, 1]},
  {"input": {"nums": [3, 2, 4], "target": 6}, "expected": [1, 2]}
]
\`\`\`
```

### Input Format Rules

- `input` keys must match the Python method's parameter names (excluding `self`)
- Primitives: use JSON numbers, strings, booleans
- Arrays: JSON arrays
- Binary trees: LeetCode level-order array with `null` for missing nodes
  - Example: `[2, 1, 3]` → root 2, left 1, right 3
  - Example: `[5, 1, 4, null, null, 3, 6]`
- Linked lists: JSON arrays of values (converted to `ListNode` chains)
  - Use parameter names: `head`, `l1`, `l2`, or `list`

### Expected Output

- Use JSON-serializable values matching what the method returns
- Tree/list outputs are compared after serialization

## Full Example

See [problems/two-sum.md](../problems/two-sum.md) for a complete reference.

## Validation

```bash
npm run validate-problems
```

This checks:
- All required frontmatter fields
- Unique slugs
- Valid categories and difficulty
- Starter code contains the declared function and class
- Test cases parse as valid JSON with at least one case

## Agent Instructions

When asked to create a new problem:

1. Read this guide and an existing problem for reference
2. Choose an appropriate slug and categories
3. Write at least 3 test cases covering edge cases
4. Ensure the starter code signature matches test case inputs
5. Run `npm run validate-problems` before finishing
6. Do not modify unrelated problems or app code unless asked
