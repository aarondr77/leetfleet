---
slug: maze-all-paths
title: Maze All Paths
difficulty: medium
categories:
  - backtracking
  - graphs
  - recursion
function: findAllPaths
class: Solution
timeout_ms: 5000
---

# Maze All Paths

You are given a 2D maze `grid` of size `m x n`. Each cell is:

- `0` — open (you can walk through it)
- `1` — wall (blocked)

Find **all** acyclic paths from the top-left corner `(0, 0)` to the bottom-right corner `(m - 1, n - 1)`.

From any open cell you may move **up, down, left, or right** into an adjacent open cell. You may not revisit a cell on the same path, so cycles are not allowed.

Return a list of paths. Each path is a list of coordinates `[row, col]` starting at `[0, 0]` and ending at `[m - 1, n - 1]`. Sort the paths in **lexicographic order** (compare paths coordinate by coordinate, row first, then column).

If no path exists, return `[]`.

## Examples

**Example 1:**

```
grid = [
  [0, 0],
  [0, 0]
]
```

- Output:
```python
[
  [[0, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [1, 1]]
]
```

**Example 2:**

```
grid = [
  [0, 0, 0],
  [0, 1, 0],
  [0, 0, 0]
]
```

- Output:
```python
[
  [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]]
]
```

- Explanation: The wall at `(1, 1)` blocks the direct diagonal routes. Two paths remain — one along the top and right edges, one along the left and bottom edges.

**Example 3:**

```
grid = [
  [0, 1],
  [1, 0]
]
```

- Output: `[]`

## Constraints

- `1 <= m, n <= 8`
- `grid[i][j]` is `0` or `1`
- `grid[0][0]` and `grid[m - 1][n - 1]` are `0`

## Starter Code

```python
class Solution:
    def findAllPaths(self, grid):
        pass
```

## Test Cases

```json
[
  {
    "input": {"grid": [[0]]},
    "expected": [[[0, 0]]]
  },
  {
    "input": {"grid": [[0, 0], [0, 0]]},
    "expected": [
      [[0, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [1, 1]]
    ]
  },
  {
    "input": {"grid": [[0, 1], [1, 0]]},
    "expected": []
  },
  {
    "input": {"grid": [[0, 0, 0], [0, 1, 0], [0, 0, 0]]},
    "expected": [
      [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
      [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]]
    ]
  },
  {
    "input": {"grid": [[0, 0, 0], [1, 1, 0], [0, 0, 0]]},
    "expected": [
      [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]]
    ]
  }
]
```
