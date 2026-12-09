MASK = 0xFFFFFFFF  # 32 ones: Python ints never overflow, so we cut to 32 bits by hand


def get_sum(a: int, b: int) -> int:  #@1
    a, b = a & MASK, b & MASK  # look at both numbers as 32-bit patterns
    while b != 0:  #@2
        carry = ((a & b) << 1) & MASK  #@3
        a = a ^ b  #@4
        b = carry  #@5
    if a > 0x7FFFFFFF:  # sign bit is set: turn the 32-bit pattern back into a negative
        a = ~(a ^ MASK)
    return a  #@7

# ---- tests (not shown in the app) ----
import random

assert get_sum(9, 11) == 20
assert get_sum(15, 1) == 16
assert get_sum(-3, 5) == 2
assert get_sum(7, 0) == 7
assert get_sum(-4, -6) == -10
assert get_sum(5, -5) == 0
for _ in range(2000):
    p, q = random.randint(-1000, 1000), random.randint(-1000, 1000)
    assert get_sum(p, q) == p + q
