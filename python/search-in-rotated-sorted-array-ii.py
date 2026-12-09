def search(nums: list[int], target: int) -> bool:  #@1
    lo, hi = 0, len(nums) - 1  #@2
    while lo <= hi:  #@3
        mid = (lo + hi) // 2  #@4
        if nums[mid] == target:  #@5
            return True  #@5
        if nums[lo] < nums[mid]:  # left half is sorted  #@6
            if nums[lo] <= target < nums[mid]:  #@7
                hi = mid - 1  #@7
            else:  #@8
                lo = mid + 1  #@8
        elif nums[lo] > nums[mid]:  # right half is sorted  #@9
            if nums[mid] < target <= nums[hi]:  #@10
                lo = mid + 1  #@10
            else:  #@11
                hi = mid - 1  #@11
        else:  # equal: cannot tell  #@12
            lo += 1  #@13
    return False  #@16

# ---- tests (not shown in the app) ----
import random

assert search([1, 0, 1, 1, 1, 1, 1], 0) is True
assert search([2, 5, 6, 0, 0, 1, 2], 1) is True
assert search([2, 5, 6, 0, 0, 1, 2], 3) is False
assert search([1, 1, 1, 1, 1, 1, 1, 1], 2) is False
assert search([3], 3) is True
for _ in range(1000):
    vals = sorted(random.randint(0, 6) for _ in range(random.randint(1, 12)))
    k = random.randrange(len(vals))
    nums = vals[k:] + vals[:k]
    t = random.randint(-1, 7)
    assert search(nums, t) == (t in nums)
