def min_distance(word1: str, word2: str) -> int:  #@1
    m, n = len(word1), len(word2)  #@2
    dp = [[0] * (n + 1) for _ in range(m + 1)]  #@3
    for i in range(m + 1):  #@4
        dp[i][0] = i  #@4
    for j in range(n + 1):  #@5
        dp[0][j] = j  #@5

    for i in range(1, m + 1):  #@7
        for j in range(1, n + 1):  #@8
            if word1[i - 1] == word2[j - 1]:  #@9
                dp[i][j] = dp[i - 1][j - 1]  #@10
            else:  #@11
                replace = dp[i - 1][j - 1]  #@12
                delete = dp[i - 1][j]  #@13
                insert = dp[i][j - 1]  #@14
                dp[i][j] = 1 + min(replace, delete, insert)  #@15
    return dp[m][n]  #@19

# ---- tests (not shown in the app) ----
assert min_distance("horse", "ros") == 3
assert min_distance("kitten", "sitting") == 3
assert min_distance("abc", "abc") == 0
assert min_distance("abc", "") == 3
assert min_distance("", "") == 0
assert min_distance("", "xy") == 2

import random
from functools import lru_cache


def _brute(a, b):
    @lru_cache(None)
    def go(i, j):
        if i == len(a):
            return len(b) - j
        if j == len(b):
            return len(a) - i
        if a[i] == b[j]:
            return go(i + 1, j + 1)
        return 1 + min(go(i + 1, j + 1), go(i + 1, j), go(i, j + 1))
    return go(0, 0)


random.seed(17)
for _ in range(200):
    x = "".join(random.choice("abc") for _ in range(random.randint(0, 7)))
    y = "".join(random.choice("abc") for _ in range(random.randint(0, 7)))
    assert min_distance(x, y) == _brute(x, y)
