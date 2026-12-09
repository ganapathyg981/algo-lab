def minimum_size(nums: list[int], max_operations: int) -> int:  #@1
    lo, hi = 1, 0  #@2
    for x in nums:  #@3
        hi = max(hi, x)  #@3
    ans = hi  #@4
    while lo <= hi:  #@5
        m = (lo + hi) // 2  #@6
        ops = 0  #@7
        for x in nums:  #@8
            ops += (x - 1) // m  #@8
        if ops <= max_operations:  #@9
            ans = m  #@10
            hi = m - 1  #@11
        else:  #@12
            lo = m + 1  #@13
    return ans  #@16

# ---- tests (not shown in the app) ----
import random as _random

assert minimum_size([9], 2) == 3
assert minimum_size([2, 4, 8, 2], 4) == 2
assert minimum_size([7, 14], 2) == 7
assert minimum_size([5, 5, 5], 1) == 5
assert minimum_size([1], 0) == 1
_random.seed(14)
for _ in range(200):
    _a = [_random.randint(1, 30) for _ in range(_random.randint(1, 5))]
    _ops = _random.randint(0, 12)
    _want = next(m for m in range(1, 31) if sum((v - 1) // m for v in _a) <= _ops)
    assert minimum_size(_a, _ops) == _want
