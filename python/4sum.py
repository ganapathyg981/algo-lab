def four_sum(nums: list[int], target: int) -> list[list[int]]:  #@1
    nums.sort()  #@2
    res = []  #@3
    n = len(nums)  #@4
    for a in range(n - 3):  #@5
        if a > 0 and nums[a] == nums[a - 1]:  #@6
            continue  #@6
        for b in range(a + 1, n - 2):  #@7
            if b > a + 1 and nums[b] == nums[b - 1]:  #@8
                continue  #@8
            l, r = b + 1, n - 1  #@9
            while l < r:  #@10
                total = nums[a] + nums[b] + nums[l] + nums[r]  #@11
                if total < target:  #@12
                    l += 1  #@12
                elif total > target:  #@13
                    r -= 1  #@13
                else:  #@14
                    res.append([nums[a], nums[b], nums[l], nums[r]])  #@15
                    l += 1  #@16
                    r -= 1  #@16
                    while l < r and nums[l] == nums[l - 1]:  #@17
                        l += 1  #@17
    return res  #@22

# ---- tests (not shown in the app) ----
assert four_sum([1, 0, -1, 0, -2, 2], 0) == [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]
assert four_sum([2, 2, 2, 2, 2], 8) == [[2, 2, 2, 2]]
assert four_sum([-3, -1, 0, 2, 4, 5, 1], 2) == [
    [-3, -1, 1, 5], [-3, -1, 2, 4], [-3, 0, 1, 4], [-1, 0, 1, 2]]
assert four_sum([1, 2, 3, 4, 5], 20) == []
assert four_sum([], 0) == []
assert four_sum([1, 2, 3], 6) == []

import random
from itertools import combinations

for _ in range(300):
    nums = [random.randint(-4, 4) for _ in range(random.randint(0, 9))]
    target = random.randint(-6, 6)
    want = sorted({tuple(sorted(t)) for t in combinations(nums, 4) if sum(t) == target})
    assert [tuple(t) for t in four_sum(nums[:], target)] == want
