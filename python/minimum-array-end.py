def min_end(n: int, x: int) -> int:  #@1
    ans = x  #@2
    k = n - 1  #@3
    bit = 1  #@4
    while k > 0:  #@5
        if (ans & bit) == 0:  #@6
            if (k & 1) == 1:  #@7
                ans |= bit  #@7
            k >>= 1  #@8
        bit <<= 1  #@10
    return ans  #@12

# ---- tests (not shown in the app) ----
import random

assert min_end(3, 4) == 6
assert min_end(6, 5) == 23
assert min_end(2, 7) == 15
assert min_end(1, 5) == 5
assert min_end(1, 1) == 1
for _ in range(300):
    n, x = random.randint(1, 40), random.randint(1, 60)
    v, left = x, n - 1
    while left > 0:  # walk up through the numbers that contain every bit of x
        v += 1
        if v & x == x:
            left -= 1
    assert min_end(n, x) == v
