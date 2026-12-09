def min_path_sum(grid: list[list[int]]) -> int:  #@1
    m, n = len(grid), len(grid[0])  #@2
    dp = [[0] * n for _ in range(m)]  #@3
    for r in range(m):  #@4
        for c in range(n):  #@5
            if r == 0 and c == 0:  #@6
                dp[r][c] = grid[r][c]  #@7
            elif r == 0:  #@8
                dp[r][c] = dp[r][c - 1] + grid[r][c]  #@9
            elif c == 0:  #@10
                dp[r][c] = dp[r - 1][c] + grid[r][c]  #@11
            else:  #@12
                up, left = dp[r - 1][c], dp[r][c - 1]  #@13
                dp[r][c] = min(up, left) + grid[r][c]  #@14
    return dp[m - 1][n - 1]  #@18

# ---- tests (not shown in the app) ----
assert min_path_sum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]) == 7
assert min_path_sum([[1, 2, 9, 1], [3, 9, 1, 1], [1, 1, 1, 9], [9, 9, 1, 1]]) == 9
assert min_path_sum([[1, 2, 3], [4, 5, 6]]) == 12
assert min_path_sum([[5, 1, 2, 4]]) == 12
assert min_path_sum([[3]]) == 3
assert min_path_sum([[1], [2], [3]]) == 6

import random


def _brute(grid, r=0, c=0):
    m, n = len(grid), len(grid[0])
    if r == m - 1 and c == n - 1:
        return grid[r][c]
    best = float("inf")
    if r + 1 < m:
        best = min(best, _brute(grid, r + 1, c))
    if c + 1 < n:
        best = min(best, _brute(grid, r, c + 1))
    return grid[r][c] + best


random.seed(2)
for _ in range(100):
    g = [[random.randint(0, 9) for _ in range(random.randint(1, 4))]]
    g += [[random.randint(0, 9) for _ in g[0]] for _ in range(random.randint(0, 3))]
    assert min_path_sum(g) == _brute(g), g
