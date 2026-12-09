def check_valid_string(s: str) -> bool:  #@1
    lo = 0  #@2
    hi = 0  #@2
    for c in s:  #@3
        if c == "(":  #@4
            lo += 1  #@5
            hi += 1  #@5
        elif c == ")":  #@6
            lo -= 1  #@7
            hi -= 1  #@7
        else:  #@8
            lo -= 1  #@9
            hi += 1  #@9
        if hi < 0:  #@11
            return False  #@11
        if lo < 0:  #@12
            lo = 0  #@12
    return lo == 0  #@14

# ---- tests (not shown in the app) ----
assert check_valid_string("(*)*))") is True
assert check_valid_string("())*") is False
assert check_valid_string("(((**") is False
assert check_valid_string("*") is True
assert check_valid_string("") is True
assert check_valid_string(")(") is False

import random
from itertools import product


def _valid(t):
    bal = 0
    for ch in t:
        bal += 1 if ch == "(" else -1
        if bal < 0:
            return False
    return bal == 0


def _brute(s):
    stars = s.count("*")
    for fill in product(["(", ")", ""], repeat=stars):
        it = iter(fill)
        if _valid("".join(next(it) if ch == "*" else ch for ch in s)):
            return True
    return False


random.seed(12)
for _ in range(400):
    t = "".join(random.choice("()*") for _ in range(random.randint(0, 8)))
    assert check_valid_string(t) == _brute(t)
