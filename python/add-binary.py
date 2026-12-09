def add_binary(a: str, b: str) -> str:  #@1
    res = []  #@2
    i, j, carry = len(a) - 1, len(b) - 1, 0  #@3
    while i >= 0 or j >= 0 or carry > 0:  #@4
        total = carry  #@5
        if i >= 0:  #@6
            total += int(a[i])  #@6
            i -= 1  #@6
        if j >= 0:  #@7
            total += int(b[j])  #@7
            j -= 1  #@7
        res.append(str(total % 2))  #@8
        carry = total // 2  #@9
    return "".join(reversed(res))  #@11

# ---- tests (not shown in the app) ----
import random

assert add_binary("1011", "111") == "10010"
assert add_binary("1010", "101") == "1111"
assert add_binary("1111111", "1") == "10000000"
assert add_binary("0", "0") == "0"
assert add_binary("1", "1") == "10"
for _ in range(500):
    x, y = random.randint(0, 5000), random.randint(0, 5000)
    assert add_binary(bin(x)[2:], bin(y)[2:]) == bin(x + y)[2:]
