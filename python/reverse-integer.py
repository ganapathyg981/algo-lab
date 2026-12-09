import math


def reverse(x: int) -> int:  #@1
    MAX = 2**31 - 1  # 2147483647  #@2
    MIN = -(2**31)  # -2147483648  #@3
    rev = 0  #@4
    while x != 0:  #@5
        digit = int(math.fmod(x, 10))  # last digit, keeps the sign of x  #@6
        x = int(x / 10)  # drop the last digit (round toward zero)  #@7
        if rev > MAX // 10:  #@8
            return 0  #@8
        if rev == MAX // 10 and digit > 7:  #@9
            return 0  #@9
        if rev < int(MIN / 10):  #@10
            return 0  #@10
        if rev == int(MIN / 10) and digit < -8:  #@11
            return 0  #@11
        rev = rev * 10 + digit  #@12
    return rev  #@14

# ---- tests (not shown in the app) ----
import random

assert reverse(123) == 321
assert reverse(-120) == -21
assert reverse(1534236469) == 0
assert reverse(1463847412) == 2147483641
assert reverse(0) == 0
assert reverse(-2147483648) == 0
assert reverse(-2147483412) == -2143847412
assert reverse(-1563847412) == 0


def _brute(v):
    r = int(str(abs(v))[::-1])
    r = -r if v < 0 else r
    return r if -(2**31) <= r <= 2**31 - 1 else 0


for _ in range(2000):
    v = random.randint(-(2**31), 2**31 - 1)
    assert reverse(v) == _brute(v)
    w = random.randint(-5000, 5000)
    assert reverse(w) == _brute(w)
