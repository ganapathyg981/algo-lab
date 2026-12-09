def search(nums: list[int], target: int) -> int:  #@1
    lo, hi = 0, len(nums) - 1  #@2
    while lo <= hi:  #@3
        mid = (lo + hi) // 2  #@4
        if nums[mid] == target:  #@5
            return mid  #@5
        if nums[lo] <= nums[mid]:  # left half is sorted  #@6
            if nums[lo] <= target < nums[mid]:  #@7
                hi = mid - 1  #@7
            else:  #@8
                lo = mid + 1  #@8
        else:  # right half is sorted  #@9
            if nums[mid] < target <= nums[hi]:  #@10
                lo = mid + 1  #@10
            else:  #@11
                hi = mid - 1  #@11
    return -1  #@14

# ---- tests (not shown in the app) ----
import random

assert search([4, 5, 6, 7, 0, 1, 2], 0) == 4
assert search([15, 18, 21, 24, 27, 30, 3, 6, 9, 12], 18) == 1
assert search([4, 5, 6, 7, 0, 1, 2], 3) == -1
assert search([1], 0) == -1
assert search([1], 1) == 0
for _ in range(500):
    vals = sorted(random.sample(range(50), random.randint(1, 12)))
    k = random.randrange(len(vals))
    nums = vals[k:] + vals[:k]
    t = random.randint(-1, 50)
    assert search(nums, t) == (nums.index(t) if t in nums else -1)
