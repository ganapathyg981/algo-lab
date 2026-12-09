def next_greater_element(nums1: list[int], nums2: list[int]) -> list[int]:  #@1
    nxt = {}  #@2
    stack = []  #@3
    for x in nums2:  #@4
        while stack and stack[-1] < x:  #@5
            nxt[stack.pop()] = x  #@6
        stack.append(x)  #@8
    res = [0] * len(nums1)  #@10
    for i in range(len(nums1)):  #@11
        res[i] = nxt.get(nums1[i], -1)  #@12
    return res  #@14

# ---- tests (not shown in the app) ----
assert next_greater_element([3, 2, 5], [6, 1, 3, 2, 4, 8, 5]) == [4, 4, -1]
assert next_greater_element([4, 1, 2], [1, 3, 4, 2]) == [-1, 3, -1]
assert next_greater_element([7, 3], [9, 7, 5, 3]) == [-1, -1]
assert next_greater_element([2, 4], [1, 2, 3, 4]) == [3, -1]
assert next_greater_element([], [1, 2]) == []
assert next_greater_element([1], [1]) == [-1]

import random


def _brute(nums1, nums2):
    res = []
    for x in nums1:
        i = nums2.index(x)
        res.append(next((y for y in nums2[i + 1:] if y > x), -1))
    return res


for _ in range(300):
    _b = random.sample(range(20), random.randint(1, 10))
    _a = random.sample(_b, random.randint(0, len(_b)))
    assert next_greater_element(_a, _b) == _brute(_a, _b)
