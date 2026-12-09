def can_jump(nums: list[int]) -> bool:  #@1
    farthest = 0  #@2
    for i in range(len(nums)):  #@3
        if i > farthest:  #@4
            return False  #@4
        farthest = max(farthest, i + nums[i])  #@5
    return True  #@7

# ---- tests (not shown in the app) ----
assert can_jump([2, 3, 1, 1, 4]) is True
assert can_jump([3, 2, 1, 0, 4]) is False
assert can_jump([7, 0, 0, 0, 0, 0, 0, 1]) is True
assert can_jump([2, 0, 2, 0, 0]) is True
assert can_jump([0]) is True
assert can_jump([0, 1]) is False

import random


def _brute(nums):
    ok = [False] * len(nums)
    ok[0] = True
    for i in range(len(nums)):
        if ok[i]:
            for j in range(i + 1, min(len(nums), i + nums[i] + 1)):
                ok[j] = True
    return ok[-1]


random.seed(2)
for _ in range(500):
    a = [random.randint(0, 3) for _ in range(random.randint(1, 8))]
    assert can_jump(a) == _brute(a)
