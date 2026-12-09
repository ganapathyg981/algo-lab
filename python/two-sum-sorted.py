def two_sum(nums: list[int], target: int) -> list[int]:  #@1
    l, r = 0, len(nums) - 1  #@2
    while l < r:  #@3
        total = nums[l] + nums[r]  #@4
        if total == target:  #@5
            return [l, r]  #@5
        if total < target:  #@6
            l += 1  #@6
        else:  #@7
            r -= 1  #@7
    return [-1, -1]  #@9

# ---- tests (not shown in the app) ----
assert two_sum([1, 3, 4, 6, 8, 10, 13, 17, 20], 19) == [3, 6]
assert two_sum([1, 2, 4, 7, 9, 12, 15, 18, 22, 30], 21) == [4, 5]
assert two_sum([1, 2, 5, 9, 12, 16], 20) == [-1, -1]
assert two_sum([], 1) == [-1, -1]
assert two_sum([2, 7], 9) == [0, 1]

import random

for _ in range(300):
    nums = sorted(random.sample(range(30), random.randint(0, 8)))
    target = random.randint(0, 50)
    exists = any(nums[i] + nums[j] == target
                 for i in range(len(nums)) for j in range(i + 1, len(nums)))
    l, r = two_sum(nums, target)
    if exists:
        assert l < r and nums[l] + nums[r] == target
    else:
        assert [l, r] == [-1, -1]
