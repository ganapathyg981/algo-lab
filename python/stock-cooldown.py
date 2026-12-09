def max_profit(prices: list[int]) -> int:  #@1
    n = len(prices)  #@2
    hold = [0] * n  # own a share  #@3
    sold = [0] * n  # sold today  #@4
    rest = [0] * n  # own nothing, free to buy  #@5
    hold[0] = -prices[0]  #@6
    sold[0] = 0  #@7
    rest[0] = 0  #@8
    for i in range(1, n):  #@9
        hold[i] = max(hold[i - 1], rest[i - 1] - prices[i])  #@10
        sold[i] = hold[i - 1] + prices[i]  #@11
        rest[i] = max(rest[i - 1], sold[i - 1])  #@12
    return max(sold[n - 1], rest[n - 1])  #@14

# ---- tests (not shown in the app) ----
assert max_profit([1, 2, 3, 0, 2]) == 3
assert max_profit([5, 4, 3, 2, 1]) == 0
assert max_profit([4]) == 0
assert max_profit([2, 1, 4, 5, 2, 9, 7, 8]) == 10
assert max_profit([1, 5]) == 4

import random


def _brute(prices, i=0, holding=False):
    if i >= len(prices):
        return 0
    best = _brute(prices, i + 1, holding)
    if holding:
        best = max(best, prices[i] + _brute(prices, i + 2, False))
    else:
        best = max(best, -prices[i] + _brute(prices, i + 1, True))
    return best


random.seed(5)
for _ in range(100):
    ps = [random.randint(0, 9) for _ in range(random.randint(1, 9))]
    assert max_profit(ps) == _brute(ps), ps
