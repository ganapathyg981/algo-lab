def find_min(nums: list[int]) -> int:  #@1
    lo, hi = 0, len(nums) - 1  #@2
    while lo < hi:  #@3
        mid = (lo + hi) // 2  #@4
        if nums[mid] > nums[hi]:  #@5
            lo = mid + 1  #@5
        else:  #@6
            hi = mid  #@6
    return nums[lo]  #@8

# ---- tests (not shown in the app) ----
assert find_min([4, 5, 6, 7, 0, 1, 2]) == 0
assert find_min([12, 15, 18, 21, 24, 27, 30, 33, 3, 6, 9]) == 3
assert find_min([11, 13, 15, 17]) == 11
assert find_min([5]) == 5
assert find_min([2, 1]) == 1
_a = list(range(-3, 20, 2))
for _k in range(len(_a)):
    assert find_min(_a[_k:] + _a[:_k]) == -3
