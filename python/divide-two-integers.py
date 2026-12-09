INT_MAX = 2**31 - 1
INT_MIN = -(2**31)


def divide(dividend: int, divisor: int) -> int:  #@1
    if dividend == INT_MIN and divisor == -1:  #@2
        return INT_MAX  # the overflow case  #@3
    negative = (dividend < 0) != (divisor < 0)  #@4
    a = abs(dividend)  #@5
    b = abs(divisor)  #@6
    quotient = 0  #@7
    while a >= b:  #@8
        chunk, count = b, 1  #@9
        while a >= (chunk << 1):  #@10
            chunk <<= 1  # double the chunk  #@11
            count <<= 1  # it holds twice as many b  #@12
        a -= chunk  #@14
        quotient += count  #@15
    return -quotient if negative else quotient  #@17

# ---- tests (not shown in the app) ----
import random

assert divide(43, 3) == 14
assert divide(-100, 7) == -14
assert divide(3, 5) == 0
assert divide(-2147483648, -1) == 2147483647
assert divide(-2147483648, 1) == -2147483648
assert divide(0, 9) == 0
for _ in range(1000):
    p = random.randint(-10000, 10000)
    q = random.choice([-1, 1]) * random.randint(1, 200)
    want = abs(p) // abs(q)
    if (p < 0) != (q < 0):
        want = -want
    assert divide(p, q) == want
