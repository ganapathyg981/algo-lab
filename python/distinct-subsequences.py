def num_distinct(s: str, t: str) -> int:  #@1
    m, n = len(s), len(t)  #@2
    dp = [[0] * (n + 1) for _ in range(m + 1)]  #@3
    for i in range(m + 1):  #@4
        dp[i][0] = 1  #@4

    for i in range(1, m + 1):  #@6
        for j in range(1, n + 1):  #@7
            dp[i][j] = dp[i - 1][j]  #@8
            if s[i - 1] == t[j - 1]:  #@9
                dp[i][j] += dp[i - 1][j - 1]  #@10
    return dp[m][n]  #@14

# ---- tests (not shown in the app) ----
assert num_distinct("rabbbit", "rabbit") == 3
assert num_distinct("babgbag", "bag") == 5
assert num_distinct("aaa", "aa") == 3
assert num_distinct("ab", "abc") == 0
assert num_distinct("abc", "") == 1
assert num_distinct("", "a") == 0

import random
from itertools import combinations

random.seed(16)
for _ in range(200):
    a = "".join(random.choice("ab") for _ in range(random.randint(0, 8)))
    b = "".join(random.choice("ab") for _ in range(random.randint(0, 4)))
    want = sum(1 for idx in combinations(range(len(a)), len(b))
               if all(a[i] == b[k] for k, i in enumerate(idx)))
    assert num_distinct(a, b) == want
