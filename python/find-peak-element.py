def find_peak_element(nums: list[int]) -> int:  #@1
    lo, hi = 0, len(nums) - 1  #@2
    while lo < hi:  #@3
        mid = (lo + hi) // 2  #@4
        if nums[mid] < nums[mid + 1]:  #@5
            lo = mid + 1  #@5
        else:  #@6
            hi = mid  #@6
    return lo  #@8

# ---- tests (not shown in the app) ----
import random as _random

assert find_peak_element([1, 2, 1, 3, 5, 6, 4]) == 5
assert find_peak_element([5, 9, 4, 7, 12, 8, 3, 6, 10, 15, 11, 2]) == 4
assert find_peak_element([2, 4, 7, 11, 16, 22]) == 5
assert find_peak_element([7]) == 0
assert find_peak_element([3, 1]) == 0
_random.seed(7)
for _ in range(300):
    _a = _random.sample(range(50), _random.randint(1, 12))
    _p = find_peak_element(_a)
    assert (_p == 0 or _a[_p - 1] < _a[_p]) and (_p == len(_a) - 1 or _a[_p] > _a[_p + 1])
