def change(amount: int, coins: list[int]) -> int:  #@1
    n = len(coins)  #@2
    dp = [[0] * (amount + 1) for _ in range(n + 1)]  #@3
    for i in range(n + 1):  #@4
        dp[i][0] = 1  #@4

    for i in range(1, n + 1):  #@6
        coin = coins[i - 1]  #@7
        for a in range(1, amount + 1):  #@8
            dp[i][a] = dp[i - 1][a]  #@9
            if a >= coin:  #@10
                dp[i][a] += dp[i][a - coin]  #@11
    return dp[n][amount]  #@15

# ---- tests (not shown in the app) ----
assert change(5, [1, 2, 5]) == 4
assert change(6, [2, 3, 4]) == 3
assert change(3, [2]) == 0
assert change(0, [1, 2]) == 1
assert change(10, [10]) == 1
assert change(4, []) == 0

import random
from functools import lru_cache


def _brute(amount, coins):
    @lru_cache(None)
    def go(i, a):
        if a == 0:
            return 1
        if i == len(coins) or a < 0:
            return 0
        return go(i + 1, a) + go(i, a - coins[i])
    return go(0, amount)


random.seed(15)
for _ in range(200):
    cs = tuple(random.sample(range(1, 10), random.randint(1, 4)))
    amt = random.randint(0, 25)
    assert change(amt, list(cs)) == _brute(amt, cs)
