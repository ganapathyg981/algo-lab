def range_bitwise_and(left: int, right: int) -> int:  #@1
    shift = 0  #@2
    while left != right:  #@3
        left >>= 1  #@4
        right >>= 1  #@5
        shift += 1  #@6
    return left << shift  #@8

# ---- tests (not shown in the app) ----
import random

assert range_bitwise_and(5, 7) == 4
assert range_bitwise_and(26, 30) == 24
assert range_bitwise_and(9, 9) == 9
assert range_bitwise_and(3, 200) == 0
assert range_bitwise_and(0, 0) == 0
for _ in range(300):
    lo = random.randint(0, 500)
    hi = lo + random.randint(0, 60)
    want = lo
    for v in range(lo, hi + 1):
        want &= v
    assert range_bitwise_and(lo, hi) == want
