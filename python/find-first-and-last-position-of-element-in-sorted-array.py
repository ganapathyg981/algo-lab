def search_range(nums: list[int], target: int) -> list[int]:  #@1
    first = find(nums, target, True)  #@2
    last = find(nums, target, False)  #@3
    return [first, last]  #@4


def find(nums: list[int], target: int, leftmost: bool) -> int:  #@7
    lo, hi, ans = 0, len(nums) - 1, -1  #@8
    while lo <= hi:  #@9
        mid = (lo + hi) // 2  #@10
        if nums[mid] < target:  #@11
            lo = mid + 1  #@11
        elif nums[mid] > target:  #@12
            hi = mid - 1  #@12
        else:  #@13
            ans = mid  # a hit: remember it  #@14
            if leftmost:  #@15
                hi = mid - 1  # keep looking left  #@15
            else:  #@16
                lo = mid + 1  # keep looking right  #@16
    return ans  #@19

# ---- tests (not shown in the app) ----
import random as _random

assert search_range([5, 7, 7, 8, 8, 8, 8, 10, 12], 8) == [3, 6]
assert search_range([5, 7, 7, 8, 8, 10], 6) == [-1, -1]
assert search_range([2, 2, 2, 2, 2, 2, 2], 2) == [0, 6]
assert search_range([4], 4) == [0, 0]
assert search_range([], 1) == [-1, -1]
_random.seed(5)
for _ in range(300):
    _a = sorted(_random.randint(0, 8) for _ in range(_random.randint(0, 10)))
    _t = _random.randint(-1, 9)
    _want = [_a.index(_t), len(_a) - 1 - _a[::-1].index(_t)] if _t in _a else [-1, -1]
    assert search_range(_a, _t) == _want
