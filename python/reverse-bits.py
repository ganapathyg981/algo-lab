def reverse_bits(n: int) -> int:  #@1
    res = 0  #@2
    for i in range(32):  #@3
        bit = (n >> i) & 1  #@4
        res = res | (bit << (31 - i))  #@5
    return res  #@7

# ---- tests (not shown in the app) ----
import random

# The app draws an 8-bit picture (19 -> 200); the code reverses all 32 bits, so the
# preset values are checked through the top byte of the 32-bit result.
assert reverse_bits(19) >> 24 == 200
assert reverse_bits(150) >> 24 == 105
assert reverse_bits(1) >> 24 == 128
assert reverse_bits(0) == 0
assert reverse_bits(43261596) == 964176192
assert reverse_bits(1) == 2**31
for _ in range(500):
    v = random.randint(0, 2**32 - 1)
    assert reverse_bits(v) == int(format(v, "032b")[::-1], 2)
