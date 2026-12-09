def candy(ratings: list[int]) -> int:  #@1
    n = len(ratings)  #@2
    candies = [1] * n  #@3,4
    for i in range(1, n):  #@5
        if ratings[i] > ratings[i - 1]:  #@6
            candies[i] = candies[i - 1] + 1  #@7
    for i in range(n - 2, -1, -1):  #@10
        if ratings[i] > ratings[i + 1]:  #@11
            need = candies[i + 1] + 1  #@12
            candies[i] = max(candies[i], need)  #@13
    total = 0  #@16
    for c in candies:  #@17
        total += c  #@17
    return total  #@18

# ---- tests (not shown in the app) ----
assert candy([1, 3, 4, 5, 3, 2, 6]) == 15
assert candy([1, 2, 2]) == 4
assert candy([5, 4, 3, 2, 1]) == 15
assert candy([4]) == 1
assert candy([]) == 0
assert candy([1, 0, 2]) == 5

import random
from itertools import product
for _ in range(150):
    rs = [random.randint(1, 4) for _ in range(random.randint(1, 5))]
    best = None
    for give in product(range(1, len(rs) + 1), repeat=len(rs)):
        ok = True
        for i in range(len(rs) - 1):
            if rs[i] > rs[i + 1] and give[i] <= give[i + 1]:
                ok = False
            if rs[i] < rs[i + 1] and give[i] >= give[i + 1]:
                ok = False
        if ok and (best is None or sum(give) < best):
            best = sum(give)
    assert candy(rs) == best
