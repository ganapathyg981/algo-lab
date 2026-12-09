def max_profit(prices: list[int]) -> int:  #@1
    profit = 0  #@2
    for i in range(1, len(prices)):  #@3
        if prices[i] > prices[i - 1]:  #@4
            profit += prices[i] - prices[i - 1]  #@5
    return profit  #@8

# ---- tests (not shown in the app) ----
assert max_profit([7, 1, 5, 3, 6, 4]) == 7
assert max_profit([2, 4, 4, 9, 3, 1, 6, 8]) == 14
assert max_profit([1, 2, 3, 4, 5]) == 4
assert max_profit([7, 6, 4, 3, 1]) == 0
assert max_profit([5]) == 0
assert max_profit([]) == 0

import random


def _brute(prices, i=0, holding=False):
    if i == len(prices):
        return 0
    best = _brute(prices, i + 1, holding)
    if holding:
        best = max(best, prices[i] + _brute(prices, i + 1, False))
    else:
        best = max(best, -prices[i] + _brute(prices, i + 1, True))
    return best


random.seed(21)
for _ in range(100):
    ps = [random.randint(0, 9) for _ in range(random.randint(0, 9))]
    assert max_profit(ps) == _brute(ps), ps
