def num_decodings(s: str) -> int:  #@1
    n = len(s)  #@2
    dp = [0] * (n + 1)  #@3
    dp[0] = 1  #@4
    for i in range(1, n + 1):  #@5
        one = int(s[i - 1])  #@6
        if one >= 1:  #@7
            dp[i] += dp[i - 1]  #@7
        if i >= 2:  #@8
            two = int(s[i - 2]) * 10 + one  #@9
            if 10 <= two <= 26:  #@10
                dp[i] += dp[i - 2]  #@10
    return dp[n]  #@13

# ---- tests (not shown in the app) ----
assert num_decodings("226") == 3
assert num_decodings("11106") == 2
assert num_decodings("1234") == 3
assert num_decodings("06") == 0
assert num_decodings("0") == 0
assert num_decodings("10") == 1
assert num_decodings("27") == 1

import random
from functools import lru_cache


def _brute(s):
    @lru_cache(None)
    def go(i):
        if i == len(s):
            return 1
        if s[i] == "0":
            return 0
        ways = go(i + 1)
        if i + 1 < len(s) and int(s[i:i + 2]) <= 26:
            ways += go(i + 2)
        return ways
    return go(0)


random.seed(3)
for _ in range(300):
    t = "".join(random.choice("0123") for _ in range(random.randint(1, 9)))
    assert num_decodings(t) == _brute(t)
