def get_permutation(n: int, k: int) -> str:  #@1
    nums = []  #@2
    fact = [0] * (n + 1)  #@3
    fact[0] = 1  #@4
    for i in range(1, n + 1):  #@5
        nums.append(i)  #@6
        fact[i] = fact[i - 1] * i  #@7
    k -= 1  # count from 0  #@9
    sb = []  #@10
    for i in range(n, 0, -1):  #@11
        block = fact[i - 1]  # size of one block  #@12
        idx = k // block  # which block holds k  #@13
        sb.append(str(nums.pop(idx)))  #@14
        k %= block  # position inside it  #@15
    return "".join(sb)  #@17

# ---- tests (not shown in the app) ----
from itertools import permutations as _perms

assert get_permutation(4, 9) == "2314"
assert get_permutation(3, 3) == "213"
assert get_permutation(5, 120) == "54321"
assert get_permutation(4, 1) == "1234"
assert get_permutation(1, 1) == "1"
for _n in range(1, 6):
    for _k, _p in enumerate(_perms(range(1, _n + 1)), 1):
        assert get_permutation(_n, _k) == "".join(map(str, _p))
