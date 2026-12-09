def minimized_maximum(n: int, quantities: list[int]) -> int:  #@1
    lo, hi = 1, 0  #@2
    for q in quantities:  #@3
        hi = max(hi, q)  #@3
    ans = hi  #@4
    while lo <= hi:  #@5
        x = (lo + hi) // 2  #@6
        stores = 0  #@7
        for q in quantities:  #@8
            stores += (q + x - 1) // x  #@8
        if stores <= n:  #@9
            ans = x  #@10
            hi = x - 1  #@11
        else:  #@12
            lo = x + 1  #@13
    return ans  #@16

# ---- tests (not shown in the app) ----
import random as _random

assert minimized_maximum(6, [11, 6]) == 3
assert minimized_maximum(7, [14, 10, 10]) == 5
assert minimized_maximum(3, [4, 9, 6]) == 9
assert minimized_maximum(1, [9]) == 9
assert minimized_maximum(5, [1]) == 1
_random.seed(13)
for _ in range(200):
    _q = [_random.randint(1, 30) for _ in range(_random.randint(1, 5))]
    _n = _random.randint(len(_q), 15)
    _want = next(x for x in range(1, 31) if sum(-(-v // x) for v in _q) <= _n)
    assert minimized_maximum(_n, _q) == _want
