def three_sum_closest(nums: list[int], target: int) -> int:  #@1
    nums.sort()  #@2
    best = nums[0] + nums[1] + nums[2]  #@3
    for i in range(len(nums) - 2):  #@4
        l, r = i + 1, len(nums) - 1  #@5
        while l < r:  #@6
            total = nums[i] + nums[l] + nums[r]  #@7
            if abs(total - target) < abs(best - target):  #@8
                best = total  #@8
            if total == target:  #@9
                return total  #@9
            if total < target:  #@10
                l += 1  #@10
            else:  #@11
                r -= 1  #@11
    return best  #@14

# ---- tests (not shown in the app) ----
assert three_sum_closest([-1, 2, 1, -4], 1) == 2
assert three_sum_closest([4, -7, 3, 9, -2, 6], 20) == 19
assert three_sum_closest([1, 2, 4, 8, 16, 3], 22) == 22
assert three_sum_closest([0, 0, 0], 1) == 0
assert three_sum_closest([1, 1, 1, 1], -100) == 3

import random
from itertools import combinations

for _ in range(300):
    nums = [random.randint(-10, 10) for _ in range(random.randint(3, 8))]
    target = random.randint(-25, 25)
    want = min(abs(a + b + c - target) for a, b, c in combinations(nums, 3))
    assert abs(three_sum_closest(nums[:], target) - target) == want
