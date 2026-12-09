class StockSpanner:  #@1
    def __init__(self):
        self.stack = []  # (price, span)  #@2

    def next(self, price: int) -> int:  #@4
        span = 1  #@5
        while self.stack and self.stack[-1][0] <= price:  #@6
            span += self.stack.pop()[1]  #@7
        self.stack.append((price, span))  #@9
        return span  #@10

# ---- tests (not shown in the app) ----
def _run(prices):
    s = StockSpanner()
    return [s.next(p) for p in prices]


assert _run([100, 80, 60, 70, 60, 75, 85]) == [1, 1, 1, 2, 1, 4, 6]
assert _run([10, 20, 30, 40, 50]) == [1, 2, 3, 4, 5]
assert _run([50, 40, 30, 20, 10]) == [1, 1, 1, 1, 1]
assert _run([30, 30, 30, 20, 30]) == [1, 2, 3, 1, 5]
assert _run([]) == []
assert _run([7]) == [1]

import random


def _brute(prices):
    res = []
    for i in range(len(prices)):
        j = i
        while j >= 0 and prices[j] <= prices[i]:
            j -= 1
        res.append(i - j)
    return res


for _ in range(300):
    _p = [random.randint(1, 9) for _ in range(random.randint(0, 12))]
    assert _run(_p) == _brute(_p)
