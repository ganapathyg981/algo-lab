def minimum_total(triangle: list[list[int]]) -> int:  #@1
    n = len(triangle)  #@2
    dp = [[0] * n for _ in range(n)]  #@3
    for c in range(n):  #@4
        dp[n - 1][c] = triangle[n - 1][c]  #@5
    for r in range(n - 2, -1, -1):  #@7
        for c in range(r + 1):  #@8
            cost = triangle[r][c]  #@9
            down, down_right = dp[r + 1][c], dp[r + 1][c + 1]  #@10
            dp[r][c] = cost + min(down, down_right)  #@11
    return dp[0][0]  #@14

# ---- tests (not shown in the app) ----
assert minimum_total([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]) == 11
assert minimum_total([[1], [2, 3], [9, 9, 1], [9, 9, 9, 1]]) == 6
assert minimum_total([[5], [9, 6], [4, 6, 8], [0, 7, 1, 5], [8, 3, 2, 6, 4]]) == 20
assert minimum_total([[7]]) == 7
assert minimum_total([[-1], [2, -3]]) == -4

import random


def _brute(tri, r=0, c=0):
    if r == len(tri) - 1:
        return tri[r][c]
    return tri[r][c] + min(_brute(tri, r + 1, c), _brute(tri, r + 1, c + 1))


random.seed(9)
for _ in range(100):
    t = [[random.randint(-9, 9) for _ in range(r + 1)] for r in range(random.randint(1, 7))]
    assert minimum_total(t) == _brute(t), t
