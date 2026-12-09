def is_happy(n: int) -> bool:  #@1
    seen = set()  #@2
    while n != 1 and n not in seen:  #@3
        seen.add(n)  #@4
        n = sum_of_squares(n)  #@5
    return n == 1  #@7


def sum_of_squares(n: int) -> int:  #@10
    total = 0  #@11
    while n > 0:  #@12
        digit = n % 10  #@13
        total += digit * digit  #@14
        n //= 10  #@15
    return total  #@17

# ---- tests (not shown in the app) ----
assert is_happy(19) is True
assert is_happy(2) is False
assert is_happy(7) is True
assert is_happy(1) is True
assert sum_of_squares(19) == 82
assert is_happy(100) is True
assert is_happy(4) is False
