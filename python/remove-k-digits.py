def remove_kdigits(num: str, k: int) -> str:  #@1
    stack = []  #@2
    for d in num:  #@3
        while k > 0 and len(stack) > 0 and stack[-1] > d:  #@4,5
            stack.pop()  #@6
            k -= 1  #@7
        stack.append(d)  #@9
    del stack[len(stack) - k:]  # still owed  #@11
    start = 0  #@12
    while start < len(stack) - 1 and stack[start] == "0":  #@13,14
        start += 1  #@14
    res = "".join(stack[start:])  #@15
    return "0" if res == "" else res  #@16

# ---- tests (not shown in the app) ----
assert remove_kdigits("1432219", 3) == "1219"
assert remove_kdigits("10200", 1) == "200"
assert remove_kdigits("12345", 2) == "123"
assert remove_kdigits("10", 2) == "0"
assert remove_kdigits("9", 0) == "9"
assert remove_kdigits("100", 1) == "0"

import random
from itertools import combinations


def _brute(num, k):
    best = None
    for keep in combinations(range(len(num)), len(num) - k):
        v = int("".join(num[i] for i in keep) or "0")
        if best is None or v < best:
            best = v
    return str(best)


random.seed(11)
for _ in range(400):
    t = str(random.randint(1, 9)) + "".join(random.choice("0123456789") for _ in range(6))
    kk = random.randint(0, len(t))
    assert remove_kdigits(t, kk) == _brute(t, kk)
