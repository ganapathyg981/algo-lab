def max_distance(position: list[int], m: int) -> int:  #@1
    position.sort()  #@2
    n = len(position)  #@3
    lo, hi = 1, position[n - 1] - position[0]  #@4
    ans = 0  #@5
    while lo <= hi:  #@6
        d = (lo + hi) // 2  #@7
        count, last = 1, position[0]  #@8
        for i in range(1, n):  #@9
            if position[i] - last >= d:  #@10
                count += 1  #@11
                last = position[i]  #@12
        if count >= m:  #@15
            ans = d  #@16
            lo = d + 1  #@17
        else:  #@18
            hi = d - 1  #@19
    return ans  #@22

# ---- tests (not shown in the app) ----
import random as _random
from itertools import combinations as _comb

assert max_distance([1, 2, 3, 4, 7], 3) == 3
assert max_distance([5, 4, 3, 2, 1, 15], 2) == 14
assert max_distance([1, 2, 4, 8, 9, 13], 4) == 3
assert max_distance([1, 3, 6, 10], 4) == 2
assert max_distance([1, 2], 2) == 1
_random.seed(10)
for _ in range(150):
    _p = _random.sample(range(1, 30), _random.randint(2, 7))
    _m = _random.randint(2, len(_p))
    _want = max(min(b - a for a, b in zip(c, c[1:])) for c in _comb(sorted(_p), _m))
    assert max_distance(_p[:], _m) == _want
