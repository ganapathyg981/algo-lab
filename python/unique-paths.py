def unique_paths(m: int, n: int) -> int:  #@1
    dp = [[0] * n for _ in range(m)]  #@2
    for r in range(m):  #@3
        for c in range(n):  #@4
            if r == 0 or c == 0:  #@5
                dp[r][c] = 1  #@6
            else:  #@7
                dp[r][c] = dp[r - 1][c] + dp[r][c - 1]  #@8
    return dp[m - 1][n - 1]  #@12

# ---- tests (not shown in the app) ----
assert unique_paths(3, 7) == 28
assert unique_paths(3, 3) == 6
assert unique_paths(5, 5) == 70
assert unique_paths(1, 6) == 1
assert unique_paths(1, 1) == 1

from math import comb

for _m in range(1, 9):
    for _n in range(1, 9):
        assert unique_paths(_m, _n) == comb(_m + _n - 2, _m - 1), (_m, _n)
