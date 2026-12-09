def coin_change(coins: list[int], amount: int) -> int:  #@1
    dp = [0] * (amount + 1)  #@2
    for i in range(1, amount + 1):  #@3
        dp[i] = amount + 1  #@3
    for i in range(1, amount + 1):  #@4
        for coin in coins:  #@5
            if coin <= i:  #@6
                dp[i] = min(dp[i], dp[i - coin] + 1)  #@7
    return -1 if dp[amount] > amount else dp[amount]  #@11

# ---- tests (not shown in the app) ----
assert coin_change([1, 2, 5], 11) == 3
assert coin_change([1, 3, 4], 6) == 2
assert coin_change([2, 5], 11) == 4
assert coin_change([2], 3) == -1
assert coin_change([1], 0) == 0
assert coin_change([7], 14) == 2

import random
from functools import lru_cache


def _brute(coins, amount):
    @lru_cache(None)
    def go(a):
        if a == 0:
            return 0
        best = float("inf")
        for c in coins:
            if c <= a:
                best = min(best, 1 + go(a - c))
        return best
    r = go(amount)
    return -1 if r == float("inf") else r


random.seed(2)
for _ in range(200):
    cs = random.sample(range(1, 12), random.randint(1, 4))
    a = random.randint(0, 40)
    assert coin_change(cs, a) == _brute(tuple(cs), a)
