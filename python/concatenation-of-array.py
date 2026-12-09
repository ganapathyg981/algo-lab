def get_concatenation(nums: list[int]) -> list[int]:  #@1
    n = len(nums)  #@2
    ans = [0] * (2 * n)  #@3
    for i in range(n):  #@4
        ans[i] = nums[i]  #@5
        ans[i + n] = nums[i]  #@6
    return ans  #@8

# ---- tests (not shown in the app) ----
assert get_concatenation([1, 4, 1, 2]) == [1, 4, 1, 2, 1, 4, 1, 2]
assert get_concatenation([22, 21, 20, 1]) == [22, 21, 20, 1, 22, 21, 20, 1]
assert get_concatenation([5]) == [5, 5]
assert get_concatenation([7, -2, 0, 7, 3]) == [7, -2, 0, 7, 3, 7, -2, 0, 7, 3]
assert get_concatenation([]) == []

import random

random.seed(22)
for _ in range(100):
    ns = [random.randint(-9, 9) for _ in range(random.randint(0, 8))]
    assert get_concatenation(ns) == ns + ns, ns
