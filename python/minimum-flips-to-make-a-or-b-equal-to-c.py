def min_flips(a: int, b: int, c: int) -> int:  #@1
    flips = 0  #@2
    while a > 0 or b > 0 or c > 0:  #@3
        x, y, z = a & 1, b & 1, c & 1  #@4
        if z == 1:  #@5
            if x == 0 and y == 0:  #@6
                flips += 1  #@6
        else:  #@7
            flips += x + y  #@8
        a >>= 1  #@10
        b >>= 1  #@10
        c >>= 1  #@10
    return flips  #@12

# ---- tests (not shown in the app) ----
import random

assert min_flips(22, 26, 21) == 4
assert min_flips(2, 6, 5) == 3
assert min_flips(1, 2, 3) == 0
assert min_flips(0, 0, 0) == 0
assert min_flips(8, 3, 5) == 3
for _ in range(300):
    a, b, c = (random.randint(0, 15) for _ in range(3))
    want = min(bin(a ^ p).count("1") + bin(b ^ q).count("1")
               for p in range(16) for q in range(16) if p | q == c)
    assert min_flips(a, b, c) == want
