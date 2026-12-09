def max_product(nums: list[int]) -> int:  #@1
    n = len(nums)  #@2
    max_end = [0] * n  #@3
    min_end = [0] * n  #@4
    max_end[0] = nums[0]  #@5
    min_end[0] = nums[0]  #@6
    best = nums[0]  #@7
    for i in range(1, n):  #@8
        x = nums[i]  #@9
        a = max_end[i - 1] * x  #@10
        b = min_end[i - 1] * x  #@11
        max_end[i] = max(x, a, b)  #@12
        min_end[i] = min(x, a, b)  #@13
        best = max(best, max_end[i])  #@14
    return best  #@16

# ---- tests (not shown in the app) ----
assert max_product([2, 3, -2, 4]) == 6
assert max_product([2, -5, -2, -4, 3]) == 24
assert max_product([-2, 0, -1]) == 0
assert max_product([-3]) == -3
assert max_product([-2, -3]) == 6

import random

random.seed(8)
for _ in range(300):
    arr = [random.randint(-4, 4) for _ in range(random.randint(1, 8))]
    want = None
    for i in range(len(arr)):
        p = 1
        for j in range(i, len(arr)):
            p *= arr[j]
            want = p if want is None else max(want, p)
    assert max_product(arr) == want
