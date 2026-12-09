def three_sum(nums: list[int]) -> list[list[int]]:  #@1
    nums.sort()  #@2
    res = []  #@3
    for i in range(len(nums) - 2):  #@4
        if nums[i] > 0:  #@5
            break  #@5
        if i > 0 and nums[i] == nums[i - 1]:  #@6
            continue  #@6
        l, r = i + 1, len(nums) - 1  #@7
        while l < r:  #@8
            total = nums[i] + nums[l] + nums[r]  #@9
            if total < 0:  #@10
                l += 1  #@10
            elif total > 0:  #@11
                r -= 1  #@11
            else:  #@12
                res.append([nums[i], nums[l], nums[r]])  #@13
                l += 1  #@14
                r -= 1  #@14
                while l < r and nums[l] == nums[l - 1]:  #@15
                    l += 1  #@15
    return res  #@19

# ---- tests (not shown in the app) ----
assert three_sum([-1, 0, 1, 2, -1, -4]) == [[-1, -1, 2], [-1, 0, 1]]
assert three_sum([-2, 0, 0, 2, 2, -2, 1, -1]) == [[-2, 0, 2], [-1, 0, 1]]
assert three_sum([0, 0, 0, 0]) == [[0, 0, 0]]
assert three_sum([1, 2, -2, -1]) == []
assert three_sum([]) == []
assert three_sum([0, 0]) == []

import random
from itertools import combinations

for _ in range(300):
    nums = [random.randint(-5, 5) for _ in range(random.randint(0, 9))]
    want = sorted({tuple(sorted(t)) for t in combinations(nums, 3) if t[0] + t[1] + t[2] == 0})
    assert [tuple(t) for t in three_sum(nums[:])] == want
