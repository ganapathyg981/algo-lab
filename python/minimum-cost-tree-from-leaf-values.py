def mct_from_leaf_values(arr: list[int]) -> int:  #@1
    n = len(arr)  #@2
    max_leaf = [[0] * n for _ in range(n)]  # largest leaf  #@3
    dp = [[0] * n for _ in range(n)]  # cheapest tree  #@4
    for i in range(n):  #@5
        max_leaf[i][i] = arr[i]  #@6
        for j in range(i + 1, n):  #@7
            max_leaf[i][j] = max(max_leaf[i][j - 1], arr[j])  #@8
    for length in range(2, n + 1):  #@11
        for i in range(n - length + 1):  #@12
            j = i + length - 1  #@13
            dp[i][j] = float("inf")  #@14
            for k in range(i, j):  #@15
                cost = (dp[i][k] + dp[k + 1][j]  #@16
                        + max_leaf[i][k] * max_leaf[k + 1][j])  #@17
                dp[i][j] = min(dp[i][j], cost)  #@18
    return dp[0][n - 1]  #@22

# ---- tests (not shown in the app) ----
assert mct_from_leaf_values([6, 2, 4]) == 32
assert mct_from_leaf_values([2, 3, 9, 4]) == 69
assert mct_from_leaf_values([4, 11]) == 44
assert mct_from_leaf_values([15, 13, 5, 3, 15]) == 500
assert mct_from_leaf_values([7]) == 0

import random
from functools import lru_cache


def _brute(arr):
    @lru_cache(maxsize=None)
    def go(i, j):
        if i == j:
            return 0
        return min(go(i, k) + go(k + 1, j) + max(arr[i:k + 1]) * max(arr[k + 1:j + 1])
                   for k in range(i, j))
    return go(0, len(arr) - 1)


random.seed(1)
for _ in range(100):
    a = [random.randint(1, 15) for _ in range(random.randint(1, 7))]
    assert mct_from_leaf_values(a) == _brute(tuple(a)), a
