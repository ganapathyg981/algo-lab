def unique_paths_with_obstacles(grid: list[list[int]]) -> int:  #@1
    m, n = len(grid), len(grid[0])  #@2
    dp = [[0] * n for _ in range(m)]  #@3
    for r in range(m):  #@4
        for c in range(n):  #@5
            if grid[r][c] == 1:  #@6
                dp[r][c] = 0  #@7
            elif r == 0 and c == 0:  #@8
                dp[r][c] = 1  #@9
            else:  #@10
                up, left = 0, 0  #@11
                if r > 0:  #@12
                    up = dp[r - 1][c]  #@12
                if c > 0:  #@13
                    left = dp[r][c - 1]  #@13
                dp[r][c] = up + left  #@14
    return dp[m - 1][n - 1]  #@18

# ---- tests (not shown in the app) ----
assert unique_paths_with_obstacles([[0, 0, 0], [0, 1, 0], [0, 0, 0]]) == 2
assert unique_paths_with_obstacles(
    [[0, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 1, 0], [1, 0, 0, 0, 0]]) == 6
assert unique_paths_with_obstacles([[0, 1, 0, 0], [0, 0, 0, 0]]) == 1
assert unique_paths_with_obstacles([[0, 0, 0], [0, 0, 1], [0, 1, 0]]) == 0
assert unique_paths_with_obstacles([[1]]) == 0
assert unique_paths_with_obstacles([[0]]) == 1

import random


def _brute(grid, r=0, c=0):
    m, n = len(grid), len(grid[0])
    if r >= m or c >= n or grid[r][c] == 1:
        return 0
    if r == m - 1 and c == n - 1:
        return 1
    return _brute(grid, r + 1, c) + _brute(grid, r, c + 1)


random.seed(10)
for _ in range(100):
    w = random.randint(1, 5)
    g = [[1 if random.random() < 0.25 else 0 for _ in range(w)]
         for _ in range(random.randint(1, 5))]
    assert unique_paths_with_obstacles(g) == _brute(g), g
