def max_profit(k: int, prices: list[int]) -> int:  #@1
    buy = [float("-inf")] * (k + 1)  # holding share j  #@2,4
    sell = [0] * (k + 1)  # j trades done  #@3
    for price in prices:  #@5
        for j in range(1, k + 1):  #@6
            buy[j] = max(buy[j], sell[j - 1] - price)  #@7
            sell[j] = max(sell[j], buy[j] + price)  #@8
    return sell[k]  #@11

# ---- tests (not shown in the app) ----
assert max_profit(2, [3, 2, 6, 5, 0, 3]) == 7
assert max_profit(2, [2, 4, 1]) == 2
assert max_profit(3, [1, 5, 2, 8, 3, 9]) == 16
assert max_profit(2, [5, 4, 3]) == 0
assert max_profit(0, [1, 5]) == 0
assert max_profit(1, []) == 0

import random
from functools import lru_cache


def _brute(k, prices):
    @lru_cache(None)
    def go(i, left, holding):
        if i == len(prices):
            return 0
        best = go(i + 1, left, holding)
        if holding:
            best = max(best, prices[i] + go(i + 1, left, False))
        elif left > 0:
            best = max(best, -prices[i] + go(i + 1, left - 1, True))
        return best
    return go(0, k, False)


random.seed(13)
for _ in range(200):
    p = tuple(random.randint(0, 15) for _ in range(random.randint(1, 9)))
    kk = random.randint(0, 4)
    assert max_profit(kk, list(p)) == _brute(kk, p)
