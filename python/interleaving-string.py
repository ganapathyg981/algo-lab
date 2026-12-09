def is_interleave(s1: str, s2: str, s3: str) -> bool:  #@1
    m, n = len(s1), len(s2)  #@2
    if m + n != len(s3):  #@3
        return False  #@3
    dp = [[False] * (n + 1) for _ in range(m + 1)]  #@4
    dp[0][0] = True  #@5

    for i in range(m + 1):  #@7
        for j in range(n + 1):  #@8
            if i > 0 and dp[i - 1][j] and s1[i - 1] == s3[i + j - 1]:  #@9
                dp[i][j] = True  #@10
            if j > 0 and dp[i][j - 1] and s2[j - 1] == s3[i + j - 1]:  #@12
                dp[i][j] = True  #@13
    return dp[m][n]  #@17

# ---- tests (not shown in the app) ----
assert is_interleave("aabcc", "dbbca", "aadbbcbcac") is True
assert is_interleave("aabcc", "dbbca", "aadbbbaccc") is False
assert is_interleave("abc", "", "abc") is True
assert is_interleave("ab", "cd", "abc") is False
assert is_interleave("", "", "") is True
assert is_interleave("a", "b", "ba") is True

import random
from functools import lru_cache


def _brute(a, b, c):
    @lru_cache(None)
    def go(i, j):
        if i + j == len(c):
            return True
        if i < len(a) and a[i] == c[i + j] and go(i + 1, j):
            return True
        return j < len(b) and b[j] == c[i + j] and go(i, j + 1)
    return len(a) + len(b) == len(c) and go(0, 0)


random.seed(18)
for _ in range(300):
    x = "".join(random.choice("ab") for _ in range(random.randint(0, 5)))
    y = "".join(random.choice("ab") for _ in range(random.randint(0, 5)))
    z = "".join(random.choice("ab") for _ in range(len(x) + len(y)))
    assert is_interleave(x, y, z) is _brute(x, y, z)
