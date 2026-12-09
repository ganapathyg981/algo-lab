def lcs(a: str, b: str) -> str:  #@1
    m, n = len(a), len(b)  #@2
    dp = [[0] * (n + 1) for _ in range(m + 1)]  #@3

    for i in range(1, m + 1):  #@5
        for j in range(1, n + 1):  #@6
            if a[i - 1] == b[j - 1]:  #@7
                dp[i][j] = dp[i - 1][j - 1] + 1  #@8
            else:  #@9
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])  #@10

    # walk back from the corner to read the answer
    out = []  #@16
    i, j = m, n  #@17
    while i > 0 and j > 0:  #@18
        if a[i - 1] == b[j - 1]:  #@19
            out.append(a[i - 1])  #@20
            i -= 1  #@21
            j -= 1  #@21
        elif dp[i - 1][j] >= dp[i][j - 1]:  #@22
            i -= 1  #@23
        else:  #@24
            j -= 1  #@25
    return "".join(reversed(out))  #@28

# ---- tests (not shown in the app) ----
assert lcs("AGGTAB", "GXTXAYB") == "GTAB"
assert lcs("ABCBDAB", "BDCABA") == "BCBA"
assert lcs("HORSE", "ROS") == "OS"
assert lcs("STONE", "LONGEST") == "ONE"
assert lcs("", "ABC") == ""
assert lcs("ABC", "XYZ") == ""

import random
from functools import lru_cache


def _is_subseq(x, y):
    it = iter(y)
    return all(ch in it for ch in x)


def _brute_len(a, b):
    @lru_cache(None)
    def go(i, j):
        if i == len(a) or j == len(b):
            return 0
        if a[i] == b[j]:
            return 1 + go(i + 1, j + 1)
        return max(go(i + 1, j), go(i, j + 1))
    return go(0, 0)


random.seed(20)
for _ in range(200):
    x = "".join(random.choice("ABC") for _ in range(random.randint(0, 8)))
    y = "".join(random.choice("ABC") for _ in range(random.randint(0, 8)))
    got = lcs(x, y)
    assert _is_subseq(got, x) and _is_subseq(got, y) and len(got) == _brute_len(x, y)
