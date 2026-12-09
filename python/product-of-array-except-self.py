def product_except_self(nums: list[int]) -> list[int]:  #@1
    n = len(nums)  #@2
    res = [0] * n  #@3
    prefix = 1  #@4
    for i in range(n):  #@5
        res[i] = prefix  #@6
        prefix = prefix * nums[i]  #@7
    suffix = 1  #@9
    for i in range(n - 1, -1, -1):  #@10
        res[i] = res[i] * suffix  #@11
        suffix = suffix * nums[i]  #@12
    return res  #@14

# ---- tests (not shown in the app) ----
assert product_except_self([1, 2, 3, 4]) == [24, 12, 8, 6]
assert product_except_self([-1, 1, 0, -3, 3]) == [0, 0, 9, 0, 0]
assert product_except_self([2, 0, 4, 0, 5]) == [0, 0, 0, 0, 0]
assert product_except_self([3, 7]) == [7, 3]
assert product_except_self([5]) == [1]

import math
import random

for _ in range(300):
    arr = [random.randint(-3, 3) for _ in range(random.randint(1, 7))]
    want = [math.prod(arr[:i] + arr[i + 1:]) for i in range(len(arr))]
    assert product_except_self(arr) == want
