def my_sqrt(x: int) -> int:  #@1
    lo, hi, ans = 0, x, 0  #@2
    while lo <= hi:  #@3
        mid = (lo + hi) // 2  #@4
        if mid * mid <= x:  #@5
            ans = mid  #@6
            lo = mid + 1  #@7
        else:  #@8
            hi = mid - 1  #@9
    return ans  #@12

# ---- tests (not shown in the app) ----
import math

assert my_sqrt(8) == 2
assert my_sqrt(16) == 4
assert my_sqrt(20) == 4
assert my_sqrt(0) == 0
assert my_sqrt(1) == 1
assert my_sqrt(2147483647) == 46340
for x in range(2000):
    assert my_sqrt(x) == math.isqrt(x)
