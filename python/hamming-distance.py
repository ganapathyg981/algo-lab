def hamming_distance(x: int, y: int) -> int:  #@1
    diff = x ^ y  #@2
    res = 0  #@3
    while diff != 0:  #@4
        res += diff & 1  #@5
        diff = diff >> 1  #@6
    return res  #@8

# ---- tests (not shown in the app) ----
import random

assert hamming_distance(1, 4) == 2
assert hamming_distance(93, 73) == 2
assert hamming_distance(0, 255) == 8
assert hamming_distance(7, 7) == 0
assert hamming_distance(0, 0) == 0
for _ in range(500):
    x, y = random.randint(0, 2**31 - 1), random.randint(0, 2**31 - 1)
    assert hamming_distance(x, y) == bin(x ^ y).count("1")
