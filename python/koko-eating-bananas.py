def min_eating_speed(piles: list[int], h: int) -> int:  #@1
    lo, hi = 1, 0  #@2
    for p in piles:  #@3
        hi = max(hi, p)  #@3
    ans = hi  #@4
    while lo <= hi:  #@5
        k = (lo + hi) // 2  #@6
        hours = 0  #@7
        for p in piles:  #@8
            hours += (p + k - 1) // k  #@8
        if hours <= h:  #@9
            ans = k  #@10
            hi = k - 1  #@11
        else:  #@12
            lo = k + 1  #@13
    return ans  #@16

# ---- tests (not shown in the app) ----
import random as _random

assert min_eating_speed([3, 6, 7, 11], 8) == 4
assert min_eating_speed([9, 4, 12, 7, 10], 5) == 12
assert min_eating_speed([3, 6, 7, 11], 27) == 1
assert min_eating_speed([8], 3) == 3
assert min_eating_speed([1], 1) == 1
_random.seed(8)
for _ in range(200):
    _p = [_random.randint(1, 30) for _ in range(_random.randint(1, 6))]
    _h = _random.randint(len(_p), 40)
    _want = next(k for k in range(1, 31) if sum(-(-x // k) for x in _p) <= _h)
    assert min_eating_speed(_p, _h) == _want
