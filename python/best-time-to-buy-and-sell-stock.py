def max_profit(prices: list[int]) -> int:  #@1
    min_price = prices[0]  #@2
    best = 0  #@3
    for day in range(1, len(prices)):  #@4
        profit = prices[day] - min_price  #@5
        if profit > best:  #@6
            best = profit  #@6
        if prices[day] < min_price:  #@7
            min_price = prices[day]  #@7
    return best  #@9

# ---- tests (not shown in the app) ----
import random

assert max_profit([7, 1, 5, 3, 6, 4]) == 5
assert max_profit([3, 8, 6, 2, 5, 9, 1, 4]) == 7
assert max_profit([7, 6, 4, 3, 1]) == 0
assert max_profit([5]) == 0
assert max_profit([1, 2]) == 1
random.seed(10)
for _ in range(300):
    p = [random.randint(0, 30) for _ in range(random.randint(1, 10))]
    want = max([p[j] - p[i] for i in range(len(p)) for j in range(i + 1, len(p))] + [0])
    assert max_profit(p) == want
