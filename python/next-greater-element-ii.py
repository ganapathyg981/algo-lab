def next_greater_elements(nums: list[int]) -> list[int]:  #@1
    n = len(nums)  #@2
    res = [-1] * n  #@3,4
    stack = []  # indices  #@5
    for i in range(2 * n):  #@6
        x = nums[i % n]  #@7
        while stack and nums[stack[-1]] < x:  #@8
            res[stack.pop()] = x  #@9
        if i < n:  #@11
            stack.append(i)  #@12
    return res  #@15

# ---- tests (not shown in the app) ----
assert next_greater_elements([3, 8, 4, 2, 5, 1]) == [8, -1, 5, 5, 8, 3]
assert next_greater_elements([1, 2, 1]) == [2, -1, 2]
assert next_greater_elements([5, 4, 3, 2]) == [-1, 5, 5, 5]
assert next_greater_elements([4, 4, 4]) == [-1, -1, -1]
assert next_greater_elements([]) == []
assert next_greater_elements([9]) == [-1]

import random


def _brute(nums):
    n = len(nums)
    res = [-1] * n
    for i in range(n):
        for d in range(1, n):
            if nums[(i + d) % n] > nums[i]:
                res[i] = nums[(i + d) % n]
                break
    return res


for _ in range(300):
    _a = [random.randint(0, 9) for _ in range(random.randint(0, 10))]
    assert next_greater_elements(_a) == _brute(_a)
