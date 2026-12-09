def count_triplets(arr: list[int]) -> int:  #@1
    n, res = len(arr), 0  #@2
    pre = [0] * (n + 1)  #@3
    for i in range(n):  #@4
        pre[i + 1] = pre[i] ^ arr[i]  #@5
    for i in range(n):  #@7
        for k in range(i + 1, n):  #@8
            if pre[i] == pre[k + 1]:  #@9
                res += k - i  #@10
    return res  #@14

# ---- tests (not shown in the app) ----
import random
from functools import reduce

assert count_triplets([2, 3, 1, 6, 7]) == 4
assert count_triplets([1, 1, 1, 1, 1]) == 10
assert count_triplets([2, 3, 4]) == 0
assert count_triplets([7]) == 0
assert count_triplets([]) == 0


def _xor(vals):
    return reduce(lambda p, q: p ^ q, vals, 0)


for _ in range(200):
    arr = [random.randint(0, 7) for _ in range(random.randint(1, 9))]
    want = 0
    for i in range(len(arr)):
        for j in range(i + 1, len(arr)):
            for k in range(j, len(arr)):
                if _xor(arr[i:j]) == _xor(arr[j:k + 1]):
                    want += 1
    assert count_triplets(arr) == want
