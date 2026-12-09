def ship_within_days(weights: list[int], days: int) -> int:  #@1
    lo, hi = 0, 0  #@2
    for w in weights:  #@3
        lo = max(lo, w)  #@4
        hi += w  #@5
    ans = hi  #@7
    while lo <= hi:  #@8
        cap = (lo + hi) // 2  #@9
        need, load = 1, 0  #@10
        for w in weights:  #@11
            if load + w > cap:  #@12
                need += 1  #@13
                load = 0  #@14
            load += w  #@16
        if need <= days:  #@18
            ans = cap  #@19
            hi = cap - 1  #@20
        else:  #@21
            lo = cap + 1  #@22
    return ans  #@25

# ---- tests (not shown in the app) ----
import random as _random

assert ship_within_days([3, 2, 2, 4, 1, 4], 3) == 6
assert ship_within_days([1, 2, 3, 1, 1], 4) == 3
assert ship_within_days([2, 3, 4, 1], 1) == 10
assert ship_within_days([5, 2, 4, 1], 4) == 5
assert ship_within_days([7], 1) == 7


def _days(ws, cap):
    need, load = 1, 0
    for w in ws:
        if load + w > cap:
            need, load = need + 1, 0
        load += w
    return need


_random.seed(3)
for _ in range(200):
    _w = [_random.randint(1, 9) for _ in range(_random.randint(1, 8))]
    _d = _random.randint(1, len(_w))
    _want = next(c for c in range(max(_w), sum(_w) + 1) if _days(_w, c) <= _d)
    assert ship_within_days(_w, _d) == _want
