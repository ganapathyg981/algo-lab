def decode(encoded: list[int]) -> list[int]:  #@1
    n = len(encoded) + 1  #@2
    total = 0  #@3
    for v in range(1, n + 1):  #@4
        total ^= v  #@5
    rest = 0  #@7
    for i in range(1, n - 1, 2):  #@8
        rest ^= encoded[i]  #@9
    perm = [0] * n  #@11
    perm[0] = total ^ rest  #@12
    for i in range(n - 1):  #@13
        perm[i + 1] = perm[i] ^ encoded[i]  #@14
    return perm  #@16

# ---- tests (not shown in the app) ----
import random

assert decode([6, 5, 4, 6]) == [2, 4, 1, 5, 3]
assert decode([3, 1]) == [1, 2, 3]
assert decode([3, 5, 3, 7, 5, 6]) == [4, 7, 2, 1, 6, 3, 5]
assert decode([3, 1, 7, 1]) == [1, 2, 3, 4, 5]
assert decode([]) == [1]
for _ in range(300):
    n = random.choice([1, 3, 5, 7, 9, 11])
    perm = random.sample(range(1, n + 1), n)
    enc = [perm[i] ^ perm[i + 1] for i in range(n - 1)]
    assert decode(enc) == perm
