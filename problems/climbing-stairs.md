---
slug: climbing-stairs
title: Climbing Stairs
difficulty: easy
categories:
  - dynamic-programming
function: climbStairs
class: Solution
timeout_ms: 5000
---

# Climbing Stairs

You are climbing a staircase. It takes `n` steps to reach the top.

Each time you can either climb `1` or `2` steps. In how many distinct ways can you climb to the top?

## Examples

**Example 1:**
- Input: `n = 2`
- Output: `2`
- Explanation: There are two ways to climb to the top: `1+1` or `2`.

**Example 2:**
- Input: `n = 3`
- Output: `3`
- Explanation: `1+1+1`, `1+2`, or `2+1`.

## Constraints

- `1 <= n <= 45`

## Starter Code

```python
class Solution:
    def climbStairs(self, n):
        pass
```

## Test Cases

```json
[
  {"input": {"n": 2}, "expected": 2},
  {"input": {"n": 3}, "expected": 3},
  {"input": {"n": 4}, "expected": 5},
  {"input": {"n": 5}, "expected": 8}
]
```
