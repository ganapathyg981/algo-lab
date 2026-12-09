def max_profit(prices: list[int]) -> int:  #@1
    buy1, sell1 = float("-inf"), 0  #@2
    buy2, sell2 = float("-inf"), 0  #@3
    for price in prices:  #@4
        buy1 = max(buy1, -price)  #@5
        sell1 = max(sell1, buy1 + price)  #@6
        buy2 = max(buy2, sell1 - price)  #@7
        sell2 = max(sell2, buy2 + price)  #@8
    return sell2  #@10

# ---- tests (not shown in the app) ----
assert max_profit([3, 3, 5, 0, 0, 3, 1, 4]) == 6
assert max_profit([1, 2, 3, 4, 5]) == 4
assert max_profit([7, 6, 4, 3, 1]) == 0
assert max_profit([5]) == 0
assert max_profit([]) == 0

import random

random.seed(12)
for _ in range(200):
    p = [random.randint(0, 15) for _ in range(random.randint(1, 9))]
    m = len(p)
    want = 0
    for a in range(m):
        for b in range(a + 1, m):
            one = p[b] - p[a]
            want = max(want, one)
            for c in range(b + 1, m):
                for d in range(c + 1, m):
                    want = max(want, one + p[d] - p[c])
    assert max_profit(p) == want
