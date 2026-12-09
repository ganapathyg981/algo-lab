import heapq


def find_maximized_capital(k: int, w: int, profits: list[int], capital: list[int]) -> int:  #@1,2
    # locked: (capital, profit), least capital on top
    locked = []  #@4,5
    # ready: profits we can afford, largest on top
    # (heapq is a min-heap, so profits are stored negated)
    ready = []  #@7,8
    for i in range(len(profits)):  #@9
        heapq.heappush(locked, (capital[i], profits[i]))  #@10
    for round_no in range(k):  #@11
        while locked and locked[0][0] <= w:  #@12
            heapq.heappush(ready, -heapq.heappop(locked)[1])  #@13
        if not ready:  #@14
            break  #@14
        w += -heapq.heappop(ready)  #@15
    return w  #@17

# ---- tests (not shown in the app) ----
assert find_maximized_capital(2, 2, [2, 5, 3, 8, 1], [1, 4, 2, 6, 0]) == 10
assert find_maximized_capital(2, 0, [1, 2, 3], [0, 1, 1]) == 4
assert find_maximized_capital(3, 0, [1, 2, 3], [0, 1, 2]) == 6
assert find_maximized_capital(3, 1, [4, 5, 6], [2, 3, 4]) == 1
assert find_maximized_capital(0, 5, [1], [0]) == 5
assert find_maximized_capital(5, 0, [], []) == 0

import random
from itertools import permutations


def _brute(k, w, profits, capital):
    best = w
    for perm in permutations(range(len(profits)), min(k, len(profits))):
        cur = w
        for i in perm:
            if capital[i] > cur:
                break
            cur += profits[i]
        best = max(best, cur)
    return best


random.seed(15)
for _ in range(300):
    m = random.randint(0, 5)
    p = [random.randint(0, 5) for _ in range(m)]
    c = [random.randint(0, 6) for _ in range(m)]
    kk, ww = random.randint(0, 4), random.randint(0, 3)
    assert find_maximized_capital(kk, ww, p, c) == _brute(kk, ww, p, c)
