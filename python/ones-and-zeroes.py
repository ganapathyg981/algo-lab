def find_max_form(strs: list[str], m: int, n: int) -> int:  #@1
    dp = [[0] * (n + 1) for _ in range(m + 1)]  #@2
    for s in strs:  #@3
        zeros, ones = 0, 0  #@4
        for ch in s:  #@5
            if ch == "0":  #@6
                zeros += 1  #@6
            else:  #@7
                ones += 1  #@7
        for i in range(m, zeros - 1, -1):  #@9
            for j in range(n, ones - 1, -1):  #@10
                dp[i][j] = max(dp[i][j],  #@11
                               dp[i - zeros][j - ones] + 1)  #@12
    return dp[m][n]  #@16

# ---- tests (not shown in the app) ----
assert find_max_form("10,0001,1,0".split(","), 3, 2) == 3
assert find_max_form("10,0,1".split(","), 1, 1) == 2
assert find_max_form("110,01,0,10,1".split(","), 2, 3) == 3
assert find_max_form("000,111,0011".split(","), 2, 1) == 0
assert find_max_form([], 3, 3) == 0
assert find_max_form(["0", "1"], 0, 0) == 0

import random
from itertools import combinations


def _brute(strs, m, n):
    best = 0
    for size in range(len(strs) + 1):
        for pick in combinations(strs, size):
            joined = "".join(pick)
            if joined.count("0") <= m and joined.count("1") <= n:
                best = size
    return best


random.seed(3)
for _ in range(100):
    ss = ["".join(random.choice("01") for _ in range(random.randint(1, 4)))
          for _ in range(random.randint(0, 6))]
    mm, nn = random.randint(0, 5), random.randint(0, 5)
    assert find_max_form(ss, mm, nn) == _brute(ss, mm, nn), (ss, mm, nn)
