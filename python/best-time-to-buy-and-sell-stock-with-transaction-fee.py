def max_profit(prices: list[int], fee: int) -> int:  #@1
    n = len(prices)  #@2
    hold = [0] * n  # own a share  #@3
    cash = [0] * n  # own nothing  #@4
    hold[0] = -prices[0]  #@5
    cash[0] = 0  #@6
    for i in range(1, n):  #@7
        hold[i] = max(hold[i - 1], cash[i - 1] - prices[i])  #@8
        cash[i] = max(cash[i - 1], hold[i - 1] + prices[i] - fee)  #@9,10
    return cash[n - 1]  #@12

# ---- tests (not shown in the app) ----
assert max_profit([1, 3, 2, 8, 4, 9], 2) == 8
assert max_profit([1, 3, 7, 5, 10, 3], 3) == 6
assert max_profit([9, 7, 4, 2], 1) == 0
assert max_profit([5], 2) == 0
assert max_profit([1, 10], 0) == 9
assert max_profit([1, 2], 5) == 0

import random
from functools import lru_cache


def _brute(prices, fee):
    @lru_cache(None)
    def go(i, holding):
        if i == len(prices):
            return 0
        best = go(i + 1, holding)
        if holding:
            best = max(best, prices[i] - fee + go(i + 1, False))
        else:
            best = max(best, -prices[i] + go(i + 1, True))
        return best
    return go(0, False)


random.seed(1)
for _ in range(200):
    p = [random.randint(1, 20) for _ in range(random.randint(1, 8))]
    f = random.randint(0, 5)
    assert max_profit(p, f) == _brute(p, f)
