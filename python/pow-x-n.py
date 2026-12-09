def my_pow(x: float, n: int) -> float:  #@1
    exp = n  #@2
    if exp < 0:  #@3
        x = 1 / x  #@4
        exp = -exp  #@5
    result = 1.0  #@7
    while exp > 0:  #@8
        if exp % 2 == 1:  #@9
            result *= x  #@9
        x *= x  #@10
        exp //= 2  #@11
    return result  #@13

# ---- tests (not shown in the app) ----
import math
import random

assert my_pow(2, 10) == 1024
assert my_pow(2, -2) == 0.25
assert my_pow(3, 5) == 243
assert my_pow(7, 0) == 1
assert my_pow(1.5, 1) == 1.5
assert my_pow(-2, 3) == -8
random.seed(3)
for _ in range(300):
    x = random.choice([-1, 1]) * random.uniform(0.5, 3)
    n = random.randint(-12, 12)
    assert math.isclose(my_pow(x, n), x ** n, rel_tol=1e-9)
