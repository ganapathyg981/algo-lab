def xor_queries(arr: list[int], queries: list[list[int]]) -> list[int]:  #@1
    n = len(arr)  #@2
    prefix = [0] * (n + 1)  #@3
    for i in range(n):  #@4
        prefix[i + 1] = prefix[i] ^ arr[i]  #@5
    res = [0] * len(queries)  #@7
    for q in range(len(queries)):  #@8
        left, right = queries[q]  #@9
        res[q] = prefix[right + 1] ^ prefix[left]  #@10
    return res  #@12

# ---- tests (not shown in the app) ----
assert xor_queries([1, 3, 4, 8], [[0, 1], [1, 2], [0, 3], [3, 3]]) == [2, 7, 14, 8]
assert xor_queries([4, 8, 2, 10], [[2, 3], [1, 3], [0, 0], [0, 3]]) == [8, 0, 4, 4]
assert xor_queries([6, 6, 6, 6, 6], [[0, 4], [1, 2], [2, 4]]) == [6, 0, 6]
assert xor_queries([5], [[0, 0]]) == [5]
assert xor_queries([7, 9], []) == []

import random
for _ in range(200):
    a = [random.randint(0, 50) for _ in range(random.randint(1, 10))]
    qs = []
    for _ in range(5):
        lo = random.randint(0, len(a) - 1)
        qs.append([lo, random.randint(lo, len(a) - 1)])
    want = []
    for lo, hi in qs:
        x = 0
        for v in a[lo:hi + 1]:
            x ^= v
        want.append(x)
    assert xor_queries(a, qs) == want
