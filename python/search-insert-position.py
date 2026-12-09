def search_insert(nums: list[int], target: int) -> int:  #@1
    lo, hi = 0, len(nums) - 1  #@2
    while lo <= hi:  #@3
        mid = (lo + hi) // 2  #@4
        if nums[mid] == target:  #@5
            return mid  #@5
        if nums[mid] < target:  #@6
            lo = mid + 1  #@6
        else:  #@7
            hi = mid - 1  #@7
    return lo  #@9

# ---- tests (not shown in the app) ----
import bisect
import random

assert search_insert([1, 3, 5, 6, 8, 10, 12], 7) == 4
assert search_insert([1, 3, 5, 6], 5) == 2
assert search_insert([1, 3, 5, 6], 7) == 4
assert search_insert([1, 3, 5, 6], 0) == 0
assert search_insert([4], 4) == 0
for _ in range(500):
    nums = sorted(random.sample(range(40), random.randint(1, 12)))
    t = random.randint(-1, 41)
    assert search_insert(nums, t) == bisect.bisect_left(nums, t)
